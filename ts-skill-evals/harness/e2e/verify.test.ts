/**
 * Runs the verifier the way the harness does: the command from `project/config.json`, started in the project
 * directory, with the two environment variables the harness sets. Each run installs the fixture's dependencies,
 * so these tests need the network and take a few seconds each. They call no model.
 */
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { exec, type ExecResult } from "../../runner/exec.ts";
import type { Command } from "../../runner/types.ts";

const PROJECT_DIR = join(import.meta.dirname, "..", "project");
const FIXTURE_ID = "eng-external-json";
const SOLUTIONS_DIR = join(import.meta.dirname, "..", "..", "fixtures", FIXTURE_ID, "solutions");

async function configuredCommand(): Promise<Command> {
  const config: unknown = JSON.parse(await readFile(join(PROJECT_DIR, "config.json"), "utf8"));
  assert.ok(typeof config === "object" && config !== null && "verifier" in config);
  const verifier = config.verifier;
  assert.ok(typeof verifier === "object" && verifier !== null && "command" in verifier && Array.isArray(verifier.command));
  const [program, ...args] = verifier.command.map(String);
  assert.ok(program !== undefined);
  return [program, ...args];
}

async function verify(outputDir: string): Promise<ExecResult> {
  return exec(await configuredCommand(), {
    cwd: PROJECT_DIR,
    timeoutSeconds: 600,
    env: { AUTORESEARCH_EVAL_ID: FIXTURE_ID, AUTORESEARCH_OUTPUT_DIR: outputDir }
  });
}

test("the reference solution passes", async () => {
  const result = await verify(join(SOLUTIONS_DIR, "reference"));
  assert.equal(result.exitCode, 0, result.stderr);
  assert.equal(result.stdout.trim(), `${FIXTURE_ID}: pass`);
});

test("a solution that fails a hidden check fails, and the output names the check", async () => {
  const result = await verify(join(SOLUTIONS_DIR, "cast-only"));
  assert.equal(result.exitCode, 1, result.stderr);
  assert.match(result.stderr, /^eng-external-json: fail\nhidden-tests: fail\n/);
});

test("a solution that changes a file outside the allowed paths fails on the write scope", async () => {
  const result = await verify(join(SOLUTIONS_DIR, "adds-dependency"));
  assert.equal(result.exitCode, 1, result.stderr);
  assert.match(result.stderr, /^write-scope: changed files outside the allowed paths: package\.json$/m);
});

test("output that writes into node_modules fails before anything runs", async () => {
  const outputDir = await mkdtemp(join(tmpdir(), "harness-verify-test-"));
  try {
    await mkdir(join(outputDir, "node_modules", "typescript", "bin"), { recursive: true });
    await writeFile(join(outputDir, "node_modules", "typescript", "bin", "tsc"), "#!/bin/sh\nexit 0\n");
    const result = await verify(outputDir);
    assert.equal(result.exitCode, 1, result.stderr);
    assert.match(result.stderr, /write-scope: the output writes paths that no task allows: node_modules\/typescript\/bin\/tsc/);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test("a missing eval id gives no verdict", async () => {
  const result = await exec(await configuredCommand(), { cwd: PROJECT_DIR, timeoutSeconds: 60, env: { AUTORESEARCH_EVAL_ID: "" } });
  assert.equal(result.exitCode, 2);
  assert.match(result.stderr, /^no verdict: AUTORESEARCH_EVAL_ID must be a fixture id/);
});
