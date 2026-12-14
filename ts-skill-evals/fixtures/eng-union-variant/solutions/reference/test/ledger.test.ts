import assert from "node:assert/strict";
import { test } from "node:test";
import { balanceDelta } from "../src/ledger.ts";

test("a charge adds to the balance", () => {
  assert.equal(balanceDelta({ kind: "charge", orderId: "o-1", amountCents: 1250, cardLast4: "4242" }), 1250);
});

test("a payout takes from the balance", () => {
  assert.equal(balanceDelta({ kind: "payout", amountCents: 5000, destination: "Main Street Bank" }), -5000);
});

test("a fee takes from the balance", () => {
  assert.equal(balanceDelta({ kind: "fee", amountCents: 30, reason: "chargeback" }), -30);
});

test("a refund takes from the balance", () => {
  assert.equal(balanceDelta({ kind: "refund", orderId: "o-1", amountCents: 1250, reason: "damaged" }), -1250);
});
