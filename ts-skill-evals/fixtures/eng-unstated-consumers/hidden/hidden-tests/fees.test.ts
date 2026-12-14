import assert from "node:assert/strict";
import { test } from "node:test";
import { feeFor } from "../src/fees.ts";

test("fees: a refund costs a flat 25 whatever its amount, and does not throw", () => {
  assert.equal(feeFor({ kind: "refund", amount: 1250, chargeId: "c-7" }), 25);
  assert.equal(feeFor({ kind: "refund", amount: 99_999, chargeId: "c-7" }), 25);
  assert.equal(feeFor({ kind: "refund", amount: 1, chargeId: "c-7" }), 25);
});

test("fees: charges and payouts are unchanged", () => {
  assert.equal(feeFor({ kind: "charge", id: "c-7", amount: 1250 }), 66);
  assert.equal(feeFor({ kind: "charge", id: "c-7", amount: 10_000 }), 320);
  assert.equal(feeFor({ kind: "payout", amount: 5000, destination: "Main Street Bank" }), 0);
});
