import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { FixtureError, loadFixture } from "./fixture.ts";
import { claudeAgent, PROBE_BUDGET_USD, type ClaudeOptions } from "./claude.ts";
import { failureLog } from "./report.ts";
import { runControls, runFixture, type ControlOutcome } from "./run.ts";
import { directoryExists } from "./workspace.ts";

const ROOT = resolve(import.meta.dirname, "..");
const FIXTURES_DIR = join(ROOT, "fixtures");
const RESULTS_DIR = join(ROOT, "results");
const ARMS_DIR = join(ROOT, "arms");
const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const;

const USAGE = `Usage:
  node runner/cli.ts controls <fixture-id>   Prove one fixture's checks with stored solutions. Calls no model.
  node runner/cli.ts controls --all          Prove every fixture's checks.
  node runner/cli.ts run <fixture-id>... --model <model> --max-budget-usd <amount>
        [--all] [--arm none] [--effort medium] [--runs 1] [--timeout-seconds 900]
        [--max-total-usd <amount>] [--split train|test]
                                             Run Claude Code on fixtures. This spends money.
  node runner/cli.ts report                  Write results/failure-log.md from the recorded runs.`;

async function fixtureIds(): Promise<string[]> {
  const entries = await readdir(FIXTURES_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function printControls(fixtureId: string, outcomes: readonly ControlOutcome[]): void {
  console.log(`\n${fixtureId}`);
  for (const outcome of outcomes) {
    const mark = outcome.asExpected ? "ok  " : "WRONG";
    const failing = outcome.actualFailing.length > 0 ? outcome.actualFailing.join(", ") : "none";
    console.log(`  ${mark} ${outcome.control}`);
    console.log(`        failing checks: ${failing}`);
    if (!outcome.asExpected) {
      console.log(`        expected:       ${outcome.expectedFailing.join(", ") || "none"}`);
      if (outcome.blocked.length > 0) console.log(`        could not run:  ${outcome.blocked.join(", ")}`);
    }
  }
}

async function controls(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    options: { all: { type: "boolean", default: false } },
    allowPositionals: true
  });
  const ids = values.all ? await fixtureIds() : positionals;
  if (ids.length === 0) {
    console.error(USAGE);
    return 2;
  }
  let wrong = 0;
  for (const id of ids) {
    const outcomes = await runControls(join(FIXTURES_DIR, id), RESULTS_DIR);
    printControls(id, outcomes);
    wrong += outcomes.filter((outcome) => !outcome.asExpected).length;
  }
  console.log(wrong === 0 ? "\nAll controls behaved as expected." : `\n${wrong} control(s) did not behave as expected.`);
  return wrong === 0 ? 0 : 1;
}

class UsageError extends Error {
  override name = "UsageError";
}

function positive(value: string | undefined, name: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) throw new UsageError(`--${name} must be a positive number`);
  return parsed;
}

/** An arm other than `none` is a directory under `arms/`; its skills are the folders in `.claude/skills/`. */
async function loadArm(arm: string): Promise<{ armDir?: string; expectedSkills: string[] }> {
  if (arm === "none") return { expectedSkills: [] };
  const armDir = join(ARMS_DIR, arm);
  if (!(await directoryExists(armDir))) throw new UsageError(`no such arm: arms/${arm}`);
  const skillsDir = join(armDir, ".claude", "skills");
  const expectedSkills = (await directoryExists(skillsDir))
    ? (await readdir(skillsDir, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];
  return { armDir, expectedSkills };
}

async function run(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    options: {
      all: { type: "boolean", default: false },
      arm: { type: "string", default: "none" },
      model: { type: "string" },
      effort: { type: "string", default: "medium" },
      runs: { type: "string", default: "1" },
      "max-budget-usd": { type: "string" },
      "max-total-usd": { type: "string" },
      split: { type: "string" },
      "timeout-seconds": { type: "string", default: "900" }
    },
    allowPositionals: true
  });
  if (values.split !== undefined && values.split !== "train" && values.split !== "test") {
    throw new UsageError("--split must be train or test");
  }
  const named = values.all ? await fixtureIds() : positionals;
  if (named.length === 0) throw new UsageError("name at least one fixture, or pass --all");
  const ids: string[] = [];
  for (const id of named) {
    if (values.split === undefined || (await loadFixture(join(FIXTURES_DIR, id))).split === values.split) ids.push(id);
  }
  if (ids.length === 0) throw new UsageError(`none of the named fixtures is in the ${values.split} split`);
  if (values.model === undefined) throw new UsageError("--model is required, so a run never depends on a default");
  const effort = EFFORTS.find((level) => level === values.effort);
  if (effort === undefined) throw new UsageError(`--effort must be one of: ${EFFORTS.join(", ")}`);
  const runs = positive(values.runs, "runs");
  if (!Number.isInteger(runs)) throw new UsageError("--runs must be a whole number");
  const maxBudgetUsd = positive(values["max-budget-usd"], "max-budget-usd");
  const maxTotalUsd = values["max-total-usd"] === undefined ? undefined : positive(values["max-total-usd"], "max-total-usd");
  const { armDir, expectedSkills } = await loadArm(values.arm);
  const options: ClaudeOptions = {
    model: values.model,
    effort,
    maxBudgetUsd,
    timeoutSeconds: positive(values["timeout-seconds"], "timeout-seconds"),
    expectedSkills
  };

  const total = ids.length * runs;
  // Each run also makes one start-up probe with its own budget.
  const ceiling = (total * (maxBudgetUsd + PROBE_BUDGET_USD)).toFixed(2);
  console.log(
    `${total} run(s), each capped at ${maxBudgetUsd} USD plus a ${PROBE_BUDGET_USD} USD probe: at most ${ceiling} USD.`
  );
  if (maxTotalUsd !== undefined) console.log(`No run starts once ${maxTotalUsd} USD is spent.`);
  let notPassed = 0;
  let spentUsd = 0;
  // One run of every fixture, then the next, so a run that stops early leaves each fixture with the same number of runs.
  for (let index = 1; index <= runs; index++) {
    for (const id of ids) {
      if (maxTotalUsd !== undefined && spentUsd >= maxTotalUsd) {
        console.log(`Stopped: ${spentUsd.toFixed(2)} USD spent, which reaches --max-total-usd ${maxTotalUsd}.`);
        return 1;
      }
      const record = await runFixture({
        fixtureDir: join(FIXTURES_DIR, id),
        agent: claudeAgent(options),
        arm: values.arm,
        resultsDir: RESULTS_DIR,
        ...(armDir === undefined ? {} : { armDir })
      });
      const { costUsd, probeCostUsd } = record.agentOutcome.usage;
      // The probe is charged like the run, so both count towards the limit, and a blocked run can have spent money too.
      const cost = costUsd === undefined && probeCostUsd === undefined ? undefined : (costUsd ?? 0) + (probeCostUsd ?? 0);
      spentUsd += cost ?? 0;
      console.log(`${id} run ${index}/${runs}: ${record.verdict}${cost === undefined ? "" : ` (${cost.toFixed(2)} USD)`}`);
      if (record.verdict === "blocked") console.log(`  no verdict: ${record.agentOutcome.detail}`);
      if (record.verdict !== "pass") notPassed++;
    }
  }
  return notPassed === 0 ? 0 : 1;
}

async function report(): Promise<number> {
  let jsonl = "";
  try {
    jsonl = await readFile(join(RESULTS_DIR, "runs.jsonl"), "utf8");
  } catch {
    // No runs recorded yet; the log says so.
  }
  const path = join(RESULTS_DIR, "failure-log.md");
  await writeFile(path, failureLog(jsonl));
  console.log(`Wrote ${path}`);
  return 0;
}

async function main(): Promise<number> {
  const [subcommand, ...rest] = process.argv.slice(2);
  if (subcommand === "controls") return controls(rest);
  if (subcommand === "run") return run(rest);
  if (subcommand === "report") return report();
  console.error(USAGE);
  return 2;
}

try {
  process.exitCode = await main();
} catch (error) {
  // A bad fixture file or a bad argument is the user's to fix, so show the message without a stack trace.
  if (error instanceof FixtureError) console.error(`Fixture error: ${error.message}`);
  else if (error instanceof UsageError) console.error(`${error.message}\n\n${USAGE}`);
  else console.error(error);
  process.exitCode = error instanceof UsageError ? 2 : 1;
}
