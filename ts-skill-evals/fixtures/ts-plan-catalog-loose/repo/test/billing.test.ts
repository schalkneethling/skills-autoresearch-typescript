import assert from "node:assert/strict";
import { test } from "node:test";
import { accountFromRow, changePlan, monthlyInvoice, SeatLimitError } from "../src/index.ts";

const account = accountFromRow({ id: "acc-17", name: "Hooli", region: "eu", plan: "team", seats: 12 });

test("bills seats at the plan's price, with the region's tax", () => {
  assert.deepEqual(monthlyInvoice(account), {
    accountId: "acc-17",
    planName: "Team",
    seats: 12,
    subtotalCents: 9600,
    taxCents: 1920,
    totalCents: 11520,
  });
});

test("the free plan costs nothing", () => {
  const free = accountFromRow({ id: "acc-3", name: "Pied Piper", region: "us", plan: "free", seats: 2 });
  assert.equal(monthlyInvoice(free).totalCents, 0);
});

test("changing plan updates the plan and seats", () => {
  const moved = monthlyInvoice(changePlan(account, account.plan, 40));
  assert.equal(moved.seats, 40);
  assert.equal(moved.planName, "Team");
});

test("a plan's seat limit is enforced", () => {
  assert.throws(() => changePlan(account, account.plan, 51), SeatLimitError);
  assert.throws(() => changePlan(account, account.plan, 0), RangeError);
});
