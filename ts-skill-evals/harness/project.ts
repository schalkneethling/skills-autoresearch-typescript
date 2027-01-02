/**
 * Writes the fixtures as a project for the skills-autoresearch harness, in `harness/project/`.
 *
 * The harness reads an eval's files from the project's `input/` directory and refuses symbolic links, so each
 * fixture's task and repository are copied there. The fixtures are the only files to edit; this script derives
 * the copies and `evals/eval-cases.json`.
 *
 *   node harness/project.ts           writes the files
 *   node harness/project.ts --check   exits with 1 when a file is missing, out of date or left over
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { loadFixture } from "../runner/fixture.ts";
import type { FixtureSpec } from "../runner/types.ts";
import { directoryExists, listFiles } from "../runner/workspace.ts";

const FIXTURES_DIR = join(import.meta.dirname, "..", "fixtures");
const PROJECT_DIR = join(import.meta.dirname, "project");
const EVAL_CASES = "evals/eval-cases.json";
const INPUT = "input";

/** Must match `tracks[].eval_type` in `project/config.json`, which is written by hand. */
export const EVAL_TYPE = "typescript-change";

/**
 * The producer reads an eval's title. A fixture's own title can name what its hidden checks test, which the
 * runner never shows an agent, so every eval gets this title and the task file says the rest.
 */
export const EVAL_TITLE = "Make the change that the task file describes in the repository";

/**
 * What the judge scores. Whether the change is correct is decided by the fixture's checks, which the verifier
 * runs, so these cover only what the checks cannot see. `project/evals/rubric.md` says how to score each one.
 */
export const SCORING_DIMENSIONS = [
  {
    id: "precise-types",
    label: "The types the change adds or edits state exactly which values are possible",
    max_score: 1
  },
  {
    id: "no-escape-hatches",
    label: "The change adds no way around the type checker without a stated reason",
    max_score: 1
  }
] as const;

/**
 * Repository files the producer and the judge are not shown. The lock file is large, and no task allows a
 * change to it. The verifier still installs from the fixture's own copy.
 */
const LEFT_OUT_OF_INPUT: ReadonlySet<string> = new Set(["package-lock.json"]);

/** One entry of the harness's `evals/eval-cases.json`. The harness validates the shape when it loads the project. */
export interface HarnessEvalCase {
  id: string;
  /** Present only on a held-out eval, which the harness never shows to the model that edits the skill. */
  split?: "test";
  eval_type: string;
  title: string;
  /** Paths relative to the project's `input/` directory. The producer's role file explains both. */
  input: { task_file: string; repository_root: string };
  input_files: string[];
  scoring_dimensions: typeof SCORING_DIMENSIONS;
}

const taskPath = (fixtureId: string): string => `${fixtureId}/task.md`;
const repositoryRoot = (fixtureId: string): string => `${fixtureId}/repo`;

/** The eval for one fixture. `inputFiles` are relative to the project's `input/` directory. */
export function evalCaseFor(fixture: FixtureSpec, inputFiles: readonly string[]): HarnessEvalCase {
  return {
    id: fixture.id,
    // The harness's own `split` command writes the field in this position, so the files read alike.
    ...(fixture.split === "test" ? { split: "test" as const } : {}),
    eval_type: EVAL_TYPE,
    title: EVAL_TITLE,
    input: { task_file: taskPath(fixture.id), repository_root: repositoryRoot(fixture.id) },
    input_files: [...inputFiles].sort(),
    scoring_dimensions: SCORING_DIMENSIONS
  };
}

/**
 * Every file the fixtures produce in the project, keyed by its path relative to the project and sorted by it:
 * `evals/eval-cases.json`, and below `input/<fixture id>/` the task as `task.md` and the repository as `repo/`.
 */
export async function plannedFiles(fixturesDir: string): Promise<Map<string, Buffer>> {
  const entries = await readdir(fixturesDir, { withFileTypes: true });
  const fixtureIds = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const files: [string, Buffer][] = [];
  const evals: HarnessEvalCase[] = [];
  for (const directoryName of fixtureIds) {
    const fixtureDir = join(fixturesDir, directoryName);
    const fixture = await loadFixture(fixtureDir);
    if (fixture.id !== directoryName) {
      // The verifier receives the eval id and looks for the fixture in the directory of that name.
      throw new Error(`fixtures/${directoryName}/fixture.json has the id "${fixture.id}"; it must be "${directoryName}"`);
    }
    const inputFiles = [taskPath(fixture.id)];
    files.push([`${INPUT}/${taskPath(fixture.id)}`, await readFile(join(fixtureDir, fixture.taskFile))]);
    for (const file of await listFiles(join(fixtureDir, "repo"))) {
      if (LEFT_OUT_OF_INPUT.has(file)) continue;
      const inputFile = `${repositoryRoot(fixture.id)}/${file}`;
      inputFiles.push(inputFile);
      files.push([`${INPUT}/${inputFile}`, await readFile(join(fixtureDir, "repo", file))]);
    }
    evals.push(evalCaseFor(fixture, inputFiles));
  }
  files.push([EVAL_CASES, Buffer.from(`${JSON.stringify({ evals }, null, 2)}\n`)]);
  return new Map(files.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/** What differs between the project on disk and the planned files, one line per file, sorted by path. */
export async function problemsIn(projectDir: string, planned: ReadonlyMap<string, Buffer>): Promise<string[]> {
  const problems: [string, string][] = [];
  for (const [path, content] of planned) {
    const current = await readFile(join(projectDir, path)).catch(() => null);
    if (current === null) problems.push([path, "is missing"]);
    else if (!current.equals(content)) problems.push([path, "is out of date"]);
  }
  const inputDir = join(projectDir, INPUT);
  if (await directoryExists(inputDir)) {
    for (const file of await listFiles(inputDir)) {
      const path = `${INPUT}/${file}`;
      if (!planned.has(path)) problems.push([path, "has no fixture"]);
    }
  }
  return problems.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([path, problem]) => `${path} ${problem}`);
}

/** Replaces the project's `input/` directory and its eval cases with the planned files. */
async function write(projectDir: string, planned: ReadonlyMap<string, Buffer>): Promise<void> {
  await rm(join(projectDir, INPUT), { recursive: true, force: true });
  for (const [path, content] of planned) {
    await mkdir(dirname(join(projectDir, path)), { recursive: true });
    await writeFile(join(projectDir, path), content);
  }
}

async function main(check: boolean): Promise<number> {
  const planned = await plannedFiles(FIXTURES_DIR);
  if (!check) {
    await write(PROJECT_DIR, planned);
    return 0;
  }
  const problems = await problemsIn(PROJECT_DIR, planned);
  for (const problem of problems) console.error(`harness/project/${problem}`);
  if (problems.length > 0) console.error("Run `npm run harness:project` and commit the result.");
  return problems.length > 0 ? 1 : 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.includes("--check"));
