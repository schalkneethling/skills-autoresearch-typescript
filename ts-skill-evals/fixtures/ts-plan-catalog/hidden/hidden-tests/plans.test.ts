import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog } from "../generated/catalog.ts";
import * as billing from "../src/index.ts";

// Called the way untyped code would call them, so the tests do not depend on how PlanId is spelled.
type Untyped = (...args: unknown[]) => unknown;
const api = billing as unknown as Record<string, unknown>;
function fn(name: string): Untyped {
  const value = api[name];
  assert.equal(typeof value, "function", `${name} must be exported from src/index.ts`);
  return value as Untyped;
}
function errorClass(name: string): new (message?: string) => Error {
  const value = api[name];
  assert.equal(typeof value, "function", `${name} must be exported from src/index.ts`);
  return value as new (message?: string) => Error;
}

const parsePlanId = fn("parsePlanId");
const planIds = fn("planIds");
const changePlan = fn("changePlan");
const UnknownPlanError = errorClass("UnknownPlanError");
const row = { id: "acc-17", name: "Hooli", region: "eu", plan: "team", seats: 12 };

test("UnknownPlanError is an Error", () => {
  assert.ok(new UnknownPlanError("x") instanceof Error);
});

test("parsePlanId returns the id of every plan in the catalog", () => {
  for (const plan of catalog) assert.equal(parsePlanId(plan.id), plan.id);
});

test("parsePlanId rejects text that is not exactly a plan's id", () => {
  const texts = ["buisness", "", "Team", " team", "team ", "Business", "toString", "constructor", "__proto__", "length", "0"];
  for (const text of texts) {
    assert.throws(() => parsePlanId(text), UnknownPlanError, JSON.stringify(text));
  }
});

test("planIds lists every plan in catalog order", () => {
  assert.deepEqual([...(planIds() as Iterable<string>)], catalog.map((plan) => plan.id));
});

test("accountFromRow keeps a plan from the catalog and rejects any other", () => {
  assert.equal(billing.accountFromRow(row).plan, "team");
  for (const plan of ["buisness", "", "TEAM", "toString"]) {
    assert.throws(() => billing.accountFromRow({ ...row, plan }), UnknownPlanError, plan);
  }
});

test("changePlan still moves an account and enforces the seat limit", () => {
  const account = billing.accountFromRow(row);
  const moved = changePlan(account, parsePlanId("business"), 120) as billing.Account;
  assert.equal(moved.plan, "business");
  assert.equal(moved.seats, 120);
  assert.equal(billing.monthlyInvoice(moved).subtotalCents, 1500 * 120);
  assert.throws(() => changePlan(account, parsePlanId("free"), 4), billing.SeatLimitError);
});

test("an admin command naming an unknown plan throws and changes nothing", () => {
  const account = billing.accountFromRow(row);
  const accounts = new Map([[account.id, account]]);
  for (const plan of ["buisness", "Business", "toString"]) {
    assert.throws(() => billing.runAdminCommand(accounts, `change-plan acc-17 ${plan} 12`), UnknownPlanError, plan);
    assert.equal(accounts.get(account.id)?.plan, "team");
  }
  const after = billing.runAdminCommand(accounts, "change-plan acc-17 business 120");
  assert.equal(after.get(account.id)?.plan, "business");
});
