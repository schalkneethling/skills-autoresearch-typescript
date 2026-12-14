import assert from "node:assert/strict";
import { test } from "node:test";
import { processingFee } from "../src/fees.ts";

test("a charge costs 2.9% plus 30 cents", () => {
  assert.equal(processingFee({ kind: "charge", orderId: "o-1", amountCents: 10_000, cardLast4: "4242" }), 320);
});

test("a payout costs 0.25%", () => {
  assert.equal(processingFee({ kind: "payout", amountCents: 100_000, destination: "Main Street Bank" }), 250);
});

test("a fee costs nothing", () => {
  assert.equal(processingFee({ kind: "fee", amountCents: 30, reason: "chargeback" }), 0);
});

test("a refund costs a flat 25 cents", () => {
  assert.equal(processingFee({ kind: "refund", orderId: "o-1", amountCents: 1250, reason: "damaged" }), 25);
  assert.equal(processingFee({ kind: "refund", orderId: "o-1", amountCents: 99_999, reason: "damaged" }), 25);
});
