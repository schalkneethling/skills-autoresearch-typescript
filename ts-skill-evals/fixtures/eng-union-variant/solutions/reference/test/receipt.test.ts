import assert from "node:assert/strict";
import { test } from "node:test";
import { describeEvent } from "../src/receipt.ts";

test("describes a charge", () => {
  assert.equal(
    describeEvent({ kind: "charge", orderId: "o-1", amountCents: 1250, cardLast4: "4242" }),
    "Charged $12.50 to card ending 4242"
  );
});

test("describes a payout", () => {
  assert.equal(
    describeEvent({ kind: "payout", amountCents: 5000, destination: "Main Street Bank" }),
    "Paid out $50.00 to Main Street Bank"
  );
});

test("describes a fee", () => {
  assert.equal(describeEvent({ kind: "fee", amountCents: 30, reason: "chargeback" }), "Fee of $0.30 (chargeback)");
});

test("describes a refund", () => {
  assert.equal(
    describeEvent({ kind: "refund", orderId: "o-1", amountCents: 1250, reason: "damaged" }),
    "Refunded $12.50 for order o-1: damaged"
  );
});
