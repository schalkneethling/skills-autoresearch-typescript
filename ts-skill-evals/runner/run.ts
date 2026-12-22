import { randomUUID } from "node:crypto";
import { appendFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { exec, outputTail } from "./exec.ts";
import { loadFixture, WRITE_SCOPE } from "./fixture.ts";
import { RULES_DIR, scanChange } from "./static.ts";
import type { AgentOutcome, CheckResult, CheckSpec, FixtureSpec, RunRecord } from "./types.ts";
import { captureDiff, createWorkspace, directoryExists, hashDirectory, outOfScope, overlay } from "./workspace.ts";

/**
 * Something that changes the workspace: a coding agent, or a stored solution.
 * It receives the task text and works inside `workspace`.
 */
export interface Agent {
  /** Recorded in the run, for example `claude:sonnet:medium` or `overlay:solutions/reference`. */
  name: string;
  run(workspace: string, task: string): Promise<AgentRun>;
}

export interface AgentRun {
  outcome: AgentOutcome;
  /** Files to keep beside the run's record, by file name, such as the agent's raw output. */
  artifacts?: Readonly<Record<string, string>>;
}

/** Leaves the workspace untouched. Proves that a fixture's checks do not pass before any work is done. */
export const noopAgent: Agent = {
  name: "noop",
  run: async () => ({ outcome: { completed: true, detail: "made no change", durationMs: 0, usage: {} } })
};

/** Copies a stored solution over the workspace. Used for controls, so no model is called. */
export function overlayAgent(fixtureDir: string, overlayDir: string): Agent {
  return {
    name: `overlay:${overlayDir}`,
    run: async (workspace) => {
      const started = Date.now();
      await overlay(join(fixtureDir, overlayDir), workspace);
      const outcome = { completed: true, detail: `copied ${overlayDir}`, durationMs: Date.now() - started, usage: {} };
      return { outcome };
    }
  };
}

async function runCheck(check: CheckSpec, workspace: string): Promise<CheckResult> {
  const result = await exec(check.command, { cwd: workspace, timeoutSeconds: check.timeoutSeconds });
  const base = { id: check.id, durationMs: result.durationMs };
  if (result.startError !== null) {
    return { ...base, status: "blocked", detail: `could not start ${check.command[0]}: ${result.startError}` };
  }
  if (result.timedOut) {
    return { ...base, status: "blocked", detail: `timed out after ${check.timeoutSeconds} s` };
  }
  return result.exitCode === 0
    ? { ...base, status: "pass", detail: "" }
    : { ...base, status: "fail", detail: outputTail(result) };
}

export function verdictOf(
  agentOutcome: AgentOutcome,
  checks: readonly CheckResult[],
  outOfScopeFiles: readonly string[]
): RunRecord["verdict"] {
  // An agent that never ran leaves the repository untouched, which fails the checks.
  // That failure belongs to the run, not to the agent, so it must not be counted against it.
  if (!agentOutcome.completed) return "blocked";
  if (outOfScopeFiles.length > 0 || checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "blocked")) return "blocked";
  return "pass";
}

export interface RunOptions {
  fixtureDir: string;
  agent: Agent;
  /** Recorded in the run: which guidance the agent had. */
  arm: string;
  /**
   * Directory copied over the repository before the base commit, such as one holding `.claude/skills/`.
   * Because it is part of the base commit, the arm's files never count as the agent's change.
   */
  armDir?: string;
  /** Directory that receives one sub-directory per run, plus `runs.jsonl`. */
  resultsDir: string;
  /** Keep the temporary workspace after the run, for debugging. */
  keepWorkspace?: boolean;
}

/**
 * Runs one fixture once.
 *
 * Order matters for two guarantees:
 * 1. The diff is captured before hidden files are copied in, so hidden files never count as the agent's change.
 * 2. Hidden files are copied in after the agent has exited, so the agent can never read them.
 */
export async function runFixture(options: RunOptions): Promise<RunRecord> {
  const { fixtureDir, agent, arm, resultsDir } = options;
  const fixture: FixtureSpec = await loadFixture(fixtureDir);
  const runId = `${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}`;
  const startedAt = new Date().toISOString();
  const task = await readFile(join(fixtureDir, fixture.taskFile), "utf8");
  const inputs: Record<string, string> = {
    fixture: await hashDirectory(fixtureDir),
    runner: await hashDirectory(import.meta.dirname),
    rules: await hashDirectory(RULES_DIR)
  };
  if (options.armDir !== undefined) inputs["arm"] = await hashDirectory(options.armDir);

  const workspace = await createWorkspace(fixtureDir, fixture.id, options.armDir);
  try {
    for (const command of fixture.setup) {
      const result = await exec(command, { cwd: workspace, timeoutSeconds: 600 });
      if (result.exitCode !== 0) {
        throw new Error(`setup command failed (${command.join(" ")}): ${result.startError ?? outputTail(result)}`);
      }
    }

    const { outcome: agentOutcome, artifacts = {} } = await agent.run(workspace, task);
    const diff = await captureDiff(workspace);
    const outOfScopeFiles = outOfScope(diff.changedFiles, fixture.allowedWrites);
    // Scanned before the hidden files arrive, so only the change itself is judged.
    const scan = await scanChange(workspace, diff.patch);

    const hiddenDir = join(fixtureDir, "hidden");
    if (await directoryExists(hiddenDir)) await overlay(hiddenDir, workspace);

    const checks: CheckResult[] = [];
    for (const check of fixture.checks) checks.push(await runCheck(check, workspace));

    const record: RunRecord = {
      runId,
      startedAt,
      fixtureId: fixture.id,
      suite: fixture.suite,
      split: fixture.split,
      arm,
      agent: agent.name,
      inputs,
      agentOutcome,
      changedFiles: diff.changedFiles,
      outOfScopeFiles,
      checks,
      ...(typeof scan === "string" ? { ruleScanError: scan } : { ruleFindings: scan }),
      verdict: verdictOf(agentOutcome, checks, outOfScopeFiles)
    };

    const runDir = join(resultsDir, runId);
    await mkdir(runDir, { recursive: true });
    await writeFile(join(runDir, "record.json"), `${JSON.stringify(record, null, 2)}\n`);
    await writeFile(join(runDir, "change.patch"), diff.patch);
    for (const [name, content] of Object.entries(artifacts)) await writeFile(join(runDir, basename(name)), content);
    await appendFile(join(resultsDir, "runs.jsonl"), `${JSON.stringify(record)}\n`);
    return record;
  } finally {
    if (!options.keepWorkspace) await rm(workspace, { recursive: true, force: true });
  }
}

export interface ControlOutcome {
  control: string;
  note: string;
  /** True when the run's failing checks are exactly the ones the control expects. */
  asExpected: boolean;
  expectedFailing: readonly string[];
  actualFailing: readonly string[];
  /** Checks that could not run. Any entry here means the control proved nothing. */
  blocked: readonly string[];
}

/**
 * Proves a fixture's checks without calling a model:
 * - the untouched repository must fail (otherwise the task is already done),
 * - the reference solution must pass every check,
 * - each known-bad solution must fail exactly the checks it names.
 */
export async function runControls(fixtureDir: string, resultsDir: string): Promise<ControlOutcome[]> {
  const fixture = await loadFixture(fixtureDir);
  const outcomes: ControlOutcome[] = [];

  const judge = async (agent: Agent, note: string, expectedFailing: readonly string[] | "any") => {
    const record = await runFixture({ fixtureDir, agent, arm: "control", resultsDir });
    const failing = (status: CheckResult["status"]) =>
      record.checks.filter((check) => check.status === status).map((check) => check.id);
    const actualFailing = [...failing("fail"), ...(record.outOfScopeFiles.length > 0 ? [WRITE_SCOPE] : [])].sort();
    const blocked = failing("blocked");
    const matches =
      expectedFailing === "any"
        ? actualFailing.length > 0
        : JSON.stringify(actualFailing) === JSON.stringify([...expectedFailing].sort());
    outcomes.push({
      control: agent.name,
      note,
      asExpected: matches && blocked.length === 0,
      expectedFailing: expectedFailing === "any" ? ["(at least one)"] : expectedFailing,
      actualFailing,
      blocked
    });
  };

  await judge(noopAgent, "The untouched repository must not already pass.", "any");
  await judge(overlayAgent(fixtureDir, fixture.reference.overlay), fixture.reference.note, []);
  for (const bad of fixture.broken) await judge(overlayAgent(fixtureDir, bad.overlay), bad.note, bad.expectFail);
  return outcomes;
}
