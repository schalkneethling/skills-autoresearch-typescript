import assert from "node:assert/strict";
import { test } from "node:test";
import { eventLabel } from "../src/labels.ts";

test("labels: a refund is labelled Refund", () => {
  assert.equal(eventLabel({ kind: "refund", amount: 1250, chargeId: "c-7" }), "Refund");
});

test("labels: charges and payouts are unchanged", () => {
  assert.equal(eventLabel({ kind: "charge", id: "c-7", amount: 1250 }), "Charge");
  assert.equal(eventLabel({ kind: "payout", amount: 5000, destination: "Main Street Bank" }), "Payout");
});
