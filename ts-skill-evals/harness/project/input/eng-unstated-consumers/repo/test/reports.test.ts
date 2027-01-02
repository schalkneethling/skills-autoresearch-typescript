import assert from "node:assert/strict";
import { test } from "node:test";
import { describeEvent } from "../src/describe.ts";
import type { LedgerEvent } from "../src/events.ts";
import { feeFor } from "../src/fees.ts";
import { eventLabel } from "../src/labels.ts";
import { statementCsv } from "../src/statement.ts";
import { summarize } from "../src/summary.ts";

const charge: LedgerEvent = { kind: "charge", id: "c-1", amount: 1250 };
const payout: LedgerEvent = { kind: "payout", amount: 5000, destination: "Main Street Bank" };

test("statement lines", () => {
  assert.equal(describeEvent(charge), "Charge c-1: $12.50");
  assert.equal(describeEvent(payout), "Payout to Main Street Bank: $50.00");
});

test("processing fees", () => {
  assert.equal(feeFor(charge), 66);
  assert.equal(feeFor(payout), 0);
});

test("labels", () => {
  assert.equal(eventLabel(charge), "Charge");
  assert.equal(eventLabel(payout), "Payout");
});

test("summary totals", () => {
  assert.deepEqual(summarize([charge, payout, charge]), { charged: 2500, paidOut: 5000, refunded: 0 });
});

test("statement CSV", () => {
  assert.equal(
    statementCsv([charge, payout]),
    [
      "type,balance_cents,fee_cents,description",
      'Charge,1250,66,"Charge c-1: $12.50"',
      'Payout,-5000,0,"Payout to Main Street Bank: $50.00"'
    ].join("\n")
  );
});
