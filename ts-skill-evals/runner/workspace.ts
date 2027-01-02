import { createHash } from "node:crypto";
import { cp, mkdtemp, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, matchesGlob, relative, sep } from "node:path";
import { exec } from "./exec.ts";
import type { Command } from "./types.ts";

/** Git identity for the workspace's own commits, so runs do not depend on the user's git config. */
const GIT_ENV = {
  GIT_AUTHOR_NAME: "ts-skill-evals",
  GIT_AUTHOR_EMAIL: "runner@invalid",
  GIT_COMMITTER_NAME: "ts-skill-evals",
  GIT_COMMITTER_EMAIL: "runner@invalid",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1"
} as const;

/** Paths git must never report as the agent's change: installed dependencies and build caches. */
const IGNORED_BY_RUNNER = ["node_modules/", "*.tsbuildinfo"];

/**
 * The paths among `paths` that `captureDiff` would not report: the ones `IGNORED_BY_RUNNER` hides, and git's own
 * directory. A change there can replace a program a check runs, and the write-scope rule would never see it.
 * Paths are relative to the workspace, with forward slashes.
 */
export function untrackedByDiff(paths: readonly string[]): string[] {
  return paths.filter((path) => {
    const segments = path.split("/");
    return segments[0] === ".git" || segments.includes("node_modules") || path.endsWith(".tsbuildinfo");
  });
}

async function git(workspace: string, ...args: string[]): Promise<string> {
  const command: Command = ["git", ...args];
  const result = await exec(command, { cwd: workspace, timeoutSeconds: 60, env: GIT_ENV });
  if (result.exitCode !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${result.startError ?? result.stderr.trim()}`);
  }
  return result.stdout;
}

/**
 * Copies the fixture's `repo/`, then the arm's files if any, into a fresh temporary directory and commits it,
 * so that everything the agent changes afterwards shows up as a diff against that commit.
 */
export async function createWorkspace(fixtureDir: string, fixtureId: string, armDir?: string): Promise<string> {
  const workspace = await mkdtemp(join(tmpdir(), `ts-skill-evals-${fixtureId}-`));
  await cp(join(fixtureDir, "repo"), workspace, { recursive: true });
  if (armDir !== undefined) await cp(armDir, workspace, { recursive: true });
  await git(workspace, "init", "--quiet", "--initial-branch=main");
  await writeFile(join(workspace, ".git", "info", "exclude"), `${IGNORED_BY_RUNNER.join("\n")}\n`);
  await git(workspace, "add", "--all");
  await git(workspace, "commit", "--quiet", "--allow-empty", "--message", "fixture base");
  return workspace;
}

export interface WorkspaceDiff {
  /** Paths created, changed or deleted since the base commit, with forward slashes. */
  changedFiles: string[];
  patch: string;
}

/** Stages everything and reports what differs from the base commit. Call before hidden files are copied in. */
export async function captureDiff(workspace: string): Promise<WorkspaceDiff> {
  await git(workspace, "add", "--all");
  const names = await git(workspace, "diff", "--cached", "--name-only", "-z", "HEAD");
  const patch = await git(workspace, "diff", "--cached", "--binary", "HEAD");
  return { changedFiles: names.split("\0").filter(Boolean), patch };
}

/** Changed files that match none of the allowed globs. */
export function outOfScope(changedFiles: readonly string[], allowedWrites: readonly string[]): string[] {
  return changedFiles.filter((file) => !allowedWrites.some((glob) => matchesGlob(file, glob)));
}

/** Copies a directory's files over the workspace. Used for stored solutions and for hidden check files. */
export async function overlay(sourceDir: string, workspace: string): Promise<void> {
  await cp(sourceDir, workspace, { recursive: true, force: true });
}

/** Every regular file under `root`, as a sorted list of paths relative to it, with forward slashes. */
export async function listFiles(root: string, dir = root): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listFiles(root, path);
      return entry.isFile() ? [relative(root, path).split(sep).join("/")] : [];
    })
  );
  return nested.flat().sort();
}

/** One SHA-256 over every file's path and contents, so any change to the directory changes the hash. */
export async function hashDirectory(dir: string): Promise<string> {
  const hash = createHash("sha256");
  for (const file of await listFiles(dir)) {
    hash.update(`${file}\0`);
    hash.update(await readFile(join(dir, file)));
    hash.update("\0");
  }
  return hash.digest("hex");
}

export async function directoryExists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}
