/**
 * The verifier command of the harness project in `harness/project/`.
 *
 * The skills-autoresearch harness runs it once for each eval, after the judge has scored the output, with:
 *
 *   AUTORESEARCH_EVAL_ID     the eval's id, which is the fixture's id
 *   AUTORESEARCH_OUTPUT_DIR  a directory that holds the files the producer returned, and nothing else
 *
 * It judges those files the way the runner judges an agent's change: it copies them over the fixture's
 * repository, checks the write scope, copies the hidden files in, and runs the fixture's checks.
 *
 * Exit codes. The harness reads any code other than 0 as a failed eval.
 *   0  pass
 *   1  fail: a check failed, or a file outside the allowed paths changed
 *   2  no verdict: a check could not run, set-up failed, or the command was called wrongly
 */
import { join } from "node:path";
import { runFixture, type Agent } from "../runner/run.ts";
import type { RunRecord } from "../runner/types.ts";
import { WRITE_SCOPE } from "../runner/fixture.ts";
import { listFiles, overlay, untrackedByDiff } from "../runner/workspace.ts";

const FIXTURES_DIR = join(import.meta.dirname, "..", "fixtures");
/** Kept apart from the runner's `results/`, so harness runs never enter the runner's failure log. */
const RESULTS_DIR = join(import.meta.dirname, "results");
/** Recorded as the arm of every run the verifier makes. The harness, not the runner, decides which skill was mounted. */
const ARM = "harness";

const EXIT_CODES = { pass: 0, fail: 1, blocked: 2 } as const satisfies Record<RunRecord["verdict"], number>;

/** Thrown when the harness did not give the verifier what it needs. */
export class VerifierUsageError extends Error {
  override name = "VerifierUsageError";
}

export function exitCodeFor(verdict: RunRecord["verdict"]): number {
  return EXIT_CODES[verdict];
}

/**
 * The fixture id in `AUTORESEARCH_EVAL_ID`. Only a plain lowercase directory name is accepted, because the
 * id becomes part of a path.
 */
export function fixtureIdFrom(value: string | undefined): string {
  if (value === undefined || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new VerifierUsageError(`AUTORESEARCH_EVAL_ID must be a fixture id, such as eng-external-json; got ${JSON.stringify(value)}`);
  }
  return value;
}

/** Copies the producer's output over the workspace, as the one change of the run. */
function outputAgent(outputDir: string): Agent {
  return {
    name: "harness-output",
    run: async (workspace) => {
      const started = Date.now();
      await overlay(outputDir, workspace);
      return {
        outcome: { completed: true, detail: "copied the producer's output", durationMs: Date.now() - started, usage: {} }
      };
    }
  };
}

/** What a run decided, for the harness to keep: the verdict, then every reason the run did not pass. */
export function report(record: RunRecord): string {
  const lines = [`${record.fixtureId}: ${record.verdict}`];
  if (record.outOfScopeFiles.length > 0) {
    lines.push(`${WRITE_SCOPE}: changed files outside the allowed paths: ${record.outOfScopeFiles.join(", ")}`);
  }
  for (const check of record.checks) {
    if (check.status === "pass") continue;
    lines.push(`${check.id}: ${check.status}`);
    if (check.detail !== "") lines.push(check.detail);
  }
  return lines.join("\n");
}

async function main(env: NodeJS.ProcessEnv): Promise<number> {
  try {
    const fixtureId = fixtureIdFrom(env["AUTORESEARCH_EVAL_ID"]);
    const outputDir = env["AUTORESEARCH_OUTPUT_DIR"];
    if (outputDir === undefined || outputDir === "") throw new VerifierUsageError("AUTORESEARCH_OUTPUT_DIR is not set");

    const untracked = untrackedByDiff(await listFiles(outputDir));
    if (untracked.length > 0) {
      // Copying these would change what the checks run, and the write-scope rule would not report them.
      console.error(`${fixtureId}: fail`);
      console.error(`${WRITE_SCOPE}: the output writes paths that no task allows: ${untracked.join(", ")}`);
      return exitCodeFor("fail");
    }

    const record = await runFixture({
      fixtureDir: join(FIXTURES_DIR, fixtureId),
      agent: outputAgent(outputDir),
      arm: ARM,
      resultsDir: RESULTS_DIR
    });
    if (record.verdict === "pass") console.log(report(record));
    else console.error(report(record));
    return exitCodeFor(record.verdict);
  } catch (error) {
    console.error(`no verdict: ${error instanceof Error ? error.message : String(error)}`);
    return exitCodeFor("blocked");
  }
}

if (import.meta.main) process.exitCode = await main(process.env);
