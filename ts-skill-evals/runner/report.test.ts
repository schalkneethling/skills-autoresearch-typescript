import assert from "node:assert/strict";
import { test } from "node:test";
import { failureLog } from "./report.ts";
import type { RunRecord } from "./types.ts";

function record(overrides: Partial<RunRecord>): RunRecord {
  return {
    runId: "r1",
    startedAt: "2026-12-13T00:00:00.000Z",
    fixtureId: "eng-external-json",
    suite: "engineering",
    arm: "none",
    agent: "claude:sonnet:medium",
    inputs: {},
    agentOutcome: { completed: true, detail: "", durationMs: 1, usage: {} },
    changedFiles: [],
    outOfScopeFiles: [],
    checks: [],
    verdict: "pass",
    ...overrides
  };
}
const jsonl = (...records: RunRecord[]) => records.map((item) => JSON.stringify(item)).join("\n");

test("says so when there are no agent runs, and leaves control runs out", () => {
  const log = failureLog(jsonl(record({ arm: "control", verdict: "fail" })));
  assert.match(log, /No agent runs recorded yet/);
});

test("counts verdicts and failed checks per fixture and arm", () => {
  const failed = record({
    runId: "r2",
    verdict: "fail",
    outOfScopeFiles: ["package.json"],
    checks: [{ id: "hidden-tests", status: "fail", detail: "1 failing", durationMs: 1 }]
  });
  const log = failureLog(jsonl(record({}), failed));
  assert.match(log, /\| eng-external-json \| none \| claude:sonnet:medium \| 2 \| 1 \| 1 \| 0 \| hidden-tests ×1, write-scope ×1 \|/);
  assert.match(log, /Wrote outside the allowed paths: package\.json/);
});

test("lists runs with no verdict apart from failures", () => {
  const blocked = record({
    verdict: "blocked",
    agentOutcome: { completed: false, detail: "Not logged in", durationMs: 1, usage: {} },
    checks: [{ id: "hidden-tests", status: "fail", detail: "untouched repository", durationMs: 1 }]
  });
  const log = failureLog(jsonl(blocked));
  assert.match(log, /\| 1 \| 0 \| 0 \| 1 \| none \|/);
  assert.match(log, /## Runs with no verdict/);
  assert.match(log, /Not logged in/);
  assert.doesNotMatch(log, /## Failed runs/);
});

test("counts unreadable lines instead of dropping them silently", () => {
  assert.match(failureLog(`${jsonl(record({}))}\nnot json\n{"runId":1}`), /2 line\(s\) of runs\.jsonl could not be read/);
});
