import assert from "node:assert/strict";
import { test } from "node:test";
import { verdictOf } from "./run.ts";
import type { AgentOutcome, CheckResult } from "./types.ts";

const ran: AgentOutcome = { completed: true, detail: "", durationMs: 1, usage: {} };
const neverRan: AgentOutcome = { ...ran, completed: false, detail: "Not logged in" };
const check = (status: CheckResult["status"]): CheckResult => ({ id: "c", status, detail: "", durationMs: 1 });

test("passes only when every check passed and every write was in scope", () => {
  assert.equal(verdictOf(ran, [check("pass")], []), "pass");
  assert.equal(verdictOf(ran, [check("pass"), check("fail")], []), "fail");
  assert.equal(verdictOf(ran, [check("pass")], ["package.json"]), "fail");
});

test("gives no verdict when a check could not run", () => {
  assert.equal(verdictOf(ran, [check("pass"), check("blocked")], []), "blocked");
});

test("a failing check outranks a check that could not run", () => {
  assert.equal(verdictOf(ran, [check("fail"), check("blocked")], []), "fail");
});

test("gives no verdict when the agent never ran, even though the untouched repository fails the checks", () => {
  assert.equal(verdictOf(neverRan, [check("fail")], []), "blocked");
});
