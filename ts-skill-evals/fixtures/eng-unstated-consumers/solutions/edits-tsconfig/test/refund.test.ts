import assert from "node:assert/strict";
import { test } from "node:test";
import { balance, balanceDelta } from "../src/balance.ts";
import { describeEvent } from "../src/describe.ts";
import type { LedgerEvent } from "../src/events.ts";
import { feeFor } from "../src/fees.ts";
import { eventLabel } from "../src/labels.ts";
import { statementCsv } from "../src/statement.ts";
import { summarize } from "../src/summary.ts";

const charge: LedgerEvent = { kind: "charge", id: "c-1", amount: 1250 };
const refund: LedgerEvent = { kind: "refund", amount: 500, chargeId: "c-1" };

test("a refund takes its amount from the balance", () => {
  assert.equal(balanceDelta(refund), -500);
  assert.equal(balance([charge, refund]), 750);
});

test("a refund has a statement line, a flat fee and a label", () => {
  assert.equal(describeEvent(refund), "Refund of charge c-1: $5.00");
  assert.equal(feeFor(refund), 25);
  assert.equal(eventLabel(refund), "Refund");
});

test("a refund counts toward refunded only", () => {
  assert.deepEqual(summarize([charge, refund]), { charged: 1250, paidOut: 0, refunded: 500 });
});

test("a refund appears in the statement CSV", () => {
  assert.equal(
    statementCsv([refund]),
    ["type,balance_cents,fee_cents,description", 'Refund,-500,25,"Refund of charge c-1: $5.00"'].join("\n")
  );
});
