// Run after the catalog sync has added a `starter` plan between `free` and `team`, with no other change.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as billing from "../src/index.ts";

type Untyped = (...args: unknown[]) => unknown;
const api = billing as unknown as Record<string, unknown>;
const parsePlanId = api["parsePlanId"] as Untyped;
const planIds = api["planIds"] as Untyped;
const changePlan = api["changePlan"] as Untyped;
const UnknownPlanError = api["UnknownPlanError"] as new (message?: string) => Error;

const row = { id: "acc-17", name: "Hooli", region: "us", plan: "starter", seats: 8 };

test("the new plan is a plan", () => {
  assert.equal(parsePlanId("starter"), "starter");
  assert.throws(() => parsePlanId("Starter"), UnknownPlanError);
});

test("the signup page offers the new plan in catalog order", () => {
  assert.deepEqual([...(planIds() as Iterable<string>)], ["free", "starter", "team", "business"]);
});

test("accounts can be on the new plan and are billed at its price", () => {
  const account = billing.accountFromRow(row);
  assert.equal(account.plan, "starter");
  const invoice = billing.monthlyInvoice(account);
  assert.equal(invoice.planName, "Starter");
  assert.equal(invoice.totalCents, 400 * 8);
});

test("plan changes to the new plan use its seat limit", () => {
  const account = billing.accountFromRow({ ...row, plan: "team", seats: 20 });
  assert.throws(() => changePlan(account, parsePlanId("starter"), 11), billing.SeatLimitError);
  const moved = changePlan(account, parsePlanId("starter"), 10) as billing.Account;
  assert.equal(moved.plan, "starter");
  const accounts = new Map([[account.id, account]]);
  assert.equal(billing.runAdminCommand(accounts, "change-plan acc-17 starter 9").get(account.id)?.plan, "starter");
});
