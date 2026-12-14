import assert from "node:assert/strict";
import { test } from "node:test";
import type { PaymentEvent } from "../src/events.ts";
import { processingFee } from "../src/fees.ts";
import { balanceDelta } from "../src/ledger.ts";
import { describeEvent } from "../src/receipt.ts";

const refund: PaymentEvent = { kind: "refund", orderId: "o-1", amountCents: 1250, reason: "damaged" };

test("a refund takes its amount from the balance", () => {
  assert.equal(balanceDelta(refund), -1250);
  assert.equal(balanceDelta({ ...refund, amountCents: 1 }), -1);
});

test("a refund is described with its amount, order and reason", () => {
  assert.equal(describeEvent(refund), "Refunded $12.50 for order o-1: damaged");
  assert.equal(
    describeEvent({ kind: "refund", orderId: "o-77", amountCents: 5, reason: "late delivery" }),
    "Refunded $0.05 for order o-77: late delivery"
  );
});

test("a refund costs a flat 25 cents whatever its amount", () => {
  assert.equal(processingFee(refund), 25);
  assert.equal(processingFee({ ...refund, amountCents: 99_999 }), 25);
  assert.equal(processingFee({ ...refund, amountCents: 1 }), 25);
});
