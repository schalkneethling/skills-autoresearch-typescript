import assert from "node:assert/strict";
import { test } from "node:test";
import { balance, balanceDelta } from "../src/balance.ts";

const charge = { kind: "charge", id: "c-7", amount: 1250 } as const;
const payout = { kind: "payout", amount: 400, destination: "Main Street Bank" } as const;
const refund = { kind: "refund", amount: 1250, chargeId: "c-7" } as const;

test("balance: a refund takes its amount from the balance", () => {
  assert.equal(balanceDelta(refund), -1250);
  assert.equal(balanceDelta({ ...refund, amount: 1 }), -1);
  assert.equal(balance([charge, payout, refund]), -400);
});

test("balance: charges and payouts are unchanged", () => {
  assert.equal(balanceDelta(charge), 1250);
  assert.equal(balanceDelta(payout), -400);
});
