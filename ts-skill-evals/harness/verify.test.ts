import assert from "node:assert/strict";
import { test } from "node:test";
import { exitCodeFor, fixtureIdFrom, report, VerifierUsageError } from "./verify.ts";
import type { RunRecord } from "../runner/types.ts";

const record: RunRecord = {
  runId: "run-1",
  startedAt: "2027-01-02T00:00:00.000Z",
  fixtureId: "eng-sample",
  suite: "engineering",
  split: "train",
  arm: "harness",
  agent: "harness-output",
  inputs: {},
  agentOutcome: { completed: true, detail: "", durationMs: 1, usage: {} },
  changedFiles: ["src/a.ts"],
  outOfScopeFiles: [],
  checks: [{ id: "typecheck", status: "pass", detail: "", durationMs: 1 }],
  verdict: "pass"
};

test("only a passing run exits with 0, and a run with no verdict has its own exit code", () => {
  assert.equal(exitCodeFor("pass"), 0);
  assert.equal(exitCodeFor("fail"), 1);
  assert.equal(exitCodeFor("blocked"), 2);
});

test("accepts an eval id that is a plain directory name", () => {
  assert.equal(fixtureIdFrom("eng-external-json"), "eng-external-json");
});

test("refuses an eval id that is missing or could leave the fixtures directory", () => {
  for (const id of [undefined, "", "../fixtures", "a/b", ".", "A-fixture"]) {
    assert.throws(() => fixtureIdFrom(id), VerifierUsageError);
  }
});

test("a passing report names the verdict alone", () => {
  assert.equal(report(record), "eng-sample: pass");
});

test("a failing report names each failed check, each check that could not run, and each file out of scope", () => {
  const failed: RunRecord = {
    ...record,
    outOfScopeFiles: ["package.json"],
    checks: [
      { id: "typecheck", status: "pass", detail: "", durationMs: 1 },
      { id: "hidden-tests", status: "fail", detail: "not ok 1 - rejects a bad file", durationMs: 1 },
      { id: "hidden-types", status: "blocked", detail: "timed out after 120 s", durationMs: 1 }
    ],
    verdict: "fail"
  };
  assert.equal(
    report(failed),
    [
      "eng-sample: fail",
      "write-scope: changed files outside the allowed paths: package.json",
      "hidden-tests: fail",
      "not ok 1 - rejects a bad file",
      "hidden-types: blocked",
      "timed out after 120 s"
    ].join("\n")
  );
});
