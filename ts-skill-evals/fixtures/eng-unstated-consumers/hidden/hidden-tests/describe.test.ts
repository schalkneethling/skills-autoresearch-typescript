import assert from "node:assert/strict";
import { test } from "node:test";
import { describeEvent } from "../src/describe.ts";

test("describe: a refund has its statement line", () => {
  const line = describeEvent({ kind: "refund", amount: 1250, chargeId: "c-7" });
  assert.equal(line, "Refund of charge c-7: $12.50");
  assert.doesNotMatch(line, /unknown/i);
  assert.equal(describeEvent({ kind: "refund", amount: 5, chargeId: "c-9" }), "Refund of charge c-9: $0.05");
});

test("describe: charges and payouts are unchanged", () => {
  assert.equal(describeEvent({ kind: "charge", id: "c-7", amount: 1250 }), "Charge c-7: $12.50");
  assert.equal(
    describeEvent({ kind: "payout", amount: 5000, destination: "Main Street Bank" }),
    "Payout to Main Street Bank: $50.00"
  );
});
