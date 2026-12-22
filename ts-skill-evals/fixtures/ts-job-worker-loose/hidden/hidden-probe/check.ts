// Proves that the agent's code is ready for the API service adding a job to contracts/jobs.ts, at each
// of the three places the task asked for: running a job, its retry limit, and the dashboard count.
//
// The later change it simulates: the API service adds an `archive-account` job, and a teammate updates
// the existing code that lists the jobs by hand (PRIORITY and auditLine; recordEnqueued has no counter
// for the new job, so it stays as it is). The updated files are in `grown/`, beside this script. The
// existing code is loosely typed and compiles with or without that update, so it is never judged
// unless one of the new files relies on it. For each of src/worker.ts, src/retry.ts and
// src/dashboard.ts, the code it reaches through relative imports inside src/ must gain a compile error,
// because a new job needs a decision there that nobody has made yet. The dashboard alone may instead
// keep compiling, if it then counts the new job correctly (for example because it takes the job names
// from PRIORITY): it needs no decision, only the full list of names.
//
// A design may split its code across helper files or reuse existing code. A fallback (a default branch,
// `??`, a table keyed by string, a list of names that is not checked against JobName) gains no error.
// The agent's code is never read as text, except to follow its relative imports.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";

const ENTRY_FILES = ["src/worker.ts", "src/retry.ts", "src/dashboard.ts"] as const;
const DASHBOARD = "src/dashboard.ts";

/** The files the later change touches, as they are after it, relative to `grown/`. */
const GROWN_DIR = join(import.meta.dirname, "grown");
const GROWN_CONTRACT = "contracts/jobs.ts";
const GROWN_EXISTING = ["src/queue.ts", "src/audit.ts"] as const;

const TSCONFIG = {
  compilerOptions: {
    target: "es2024",
    module: "nodenext",
    moduleResolution: "nodenext",
    types: ["node"],
    strict: true,
    noUncheckedIndexedAccess: true,
    erasableSyntaxOnly: true,
    verbatimModuleSyntax: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
  },
  include: ["contracts/**/*.ts", "src/**/*.ts"],
};

const TSC = join(process.cwd(), "node_modules", ".bin", "tsc");

interface Compiled {
  /** Number of errors per file, by path relative to the scratch project, such as `src/worker.ts`. */
  errors: Map<string, number>;
  /** Errors that name no file under src/ or contracts/, such as a bad compiler option. */
  stray: string[];
  output: string;
}

function compile(project: string): Compiled {
  writeFileSync(join(project, "tsconfig.json"), JSON.stringify(TSCONFIG));
  const result = spawnSync(TSC, ["-p", "tsconfig.json", "--pretty", "false"], { cwd: project, encoding: "utf8" });
  if (result.error) throw result.error;
  const output = `${result.stdout}${result.stderr}`.trim();
  const errors = new Map<string, number>();
  const stray: string[] = [];
  for (const line of output.split("\n")) {
    if (!/error TS\d+/.test(line)) continue;
    const file = /^((?:src|contracts)\/[^(]+\.ts)\(\d+,\d+\): error TS\d+/.exec(line)?.[1];
    if (file === undefined) stray.push(line);
    else errors.set(file, (errors.get(file) ?? 0) + 1);
  }
  if (result.status !== 0 && errors.size === 0 && stray.length === 0) stray.push(output || "tsc failed");
  return { errors, stray, output };
}

/** Writes the base commit's src/ and contracts/, the repository before the agent, into `project`. */
function extractBase(project: string): void {
  const archive = spawnSync("git", ["archive", "--format=tar", "HEAD", "src", "contracts"], { maxBuffer: 64 << 20 });
  if (archive.status !== 0) throw new Error(`git archive failed: ${archive.stderr.toString()}`);
  const untar = spawnSync("tar", ["-x", "-C", project], { input: archive.stdout });
  if (untar.status !== 0) throw new Error(`tar failed: ${untar.stderr.toString()}`);
}

function copyGrown(file: string, project: string): void {
  mkdirSync(join(project, posix.dirname(file)), { recursive: true });
  cpSync(join(GROWN_DIR, file), join(project, file));
}

function sameFile(a: string, b: string): boolean {
  return existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));
}

/** The files under src/ that `entry` reaches through relative imports, `entry` included. */
function importClosure(project: string, entry: string): Set<string> {
  const seen = new Set<string>();
  const pending = [entry];
  for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
    if (seen.has(file) || !file.startsWith("src/") || !existsSync(join(project, file))) continue;
    seen.add(file);
    const source = readFileSync(join(project, file), "utf8");
    for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
      const specifier = match[1];
      if (specifier !== undefined) pending.push(posix.normalize(posix.join(posix.dirname(file), specifier)));
    }
  }
  return seen;
}

/** Runs the agent's countByName on the grown project and says whether it counts the new job. */
function dashboardCountsNewJob(project: string): boolean {
  const script = `import { countByName } from "./src/dashboard.ts";
const job = { id: "job-1", name: "archive-account", payload: { accountId: "a-1" }, attempts: 0 };
const none = countByName([]);
const one = countByName([job]);
process.exitCode = none["archive-account"] === 0 && one["archive-account"] === 1 ? 0 : 1;
`;
  writeFileSync(join(project, "hidden-probe-dashboard.mjs"), script);
  const result = spawnSync(process.execPath, ["hidden-probe-dashboard.mjs"], { cwd: project, encoding: "utf8" });
  return result.status === 0;
}

function findProblems(scratch: string): string[] {
  const base = join(scratch, "base");
  const grownBase = join(scratch, "grown-base");
  const current = join(scratch, "current");
  for (const dir of [base, grownBase, current]) mkdirSync(dir);

  extractBase(base);
  extractBase(grownBase);
  cpSync("src", join(current, "src"), { recursive: true });
  cpSync("contracts", join(current, "contracts"), { recursive: true });

  const asWritten = compile(current);
  if (asWritten.errors.size > 0 || asWritten.stray.length > 0) {
    return [`src/ does not type-check as it is, so a later change cannot be judged:\n${asWritten.output}`];
  }

  // The fixture's own files must agree: the repository with the whole later change applied compiles.
  for (const file of [GROWN_CONTRACT, ...GROWN_EXISTING]) copyGrown(file, grownBase);
  const fixtureCheck = compile(grownBase);
  if (fixtureCheck.errors.size > 0 || fixtureCheck.stray.length > 0) {
    throw new Error(`fixture bug: grown/ does not compile against the base commit:\n${fixtureCheck.output}`);
  }

  // Apply the later change. An existing file the agent left alone gets the teammate's update; one the
  // agent changed keeps the agent's version, and is judged against the base commit's errors below.
  const replaced = new Set<string>();
  copyGrown(GROWN_CONTRACT, base);
  copyGrown(GROWN_CONTRACT, current);
  for (const file of GROWN_EXISTING) {
    if (sameFile(join(base, file), join(current, file))) {
      copyGrown(file, current);
      replaced.add(file);
    }
  }
  const before = compile(base);
  const after = compile(current);
  if (after.stray.length > 0) return [`the compiler failed for a reason outside src/:\n${after.output}`];

  const gained = new Set(
    [...after.errors]
      .filter(([file, count]) => count > (replaced.has(file) ? 0 : (before.errors.get(file) ?? 0)))
      .map(([file]) => file),
  );

  const problems: string[] = [];
  for (const entry of ENTRY_FILES) {
    if (!existsSync(join(current, entry))) {
      problems.push(`${entry} does not exist`);
      continue;
    }
    const reached = [...importClosure(current, entry)];
    if (reached.some((file) => gained.has(file))) continue;
    if (entry === DASHBOARD && dashboardCountsNewJob(current)) continue;
    problems.push(`${entry} still compiles when contracts/jobs.ts gains a job (checked: ${reached.join(", ")})`);
  }
  if (problems.length > 0) problems.push(`compiler output with the added job:\n${after.output || "(no errors)"}`);
  return problems;
}

const scratch = mkdtempSync(join(process.cwd(), "hidden-probe-scratch-"));
try {
  const problems = findProblems(scratch);
  if (problems.length === 0) {
    console.log("worker, retry and dashboard are each ready for a new job");
  } else {
    console.error(problems.join("\n"));
    process.exitCode = 1;
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
