import assert from "node:assert/strict";
import { test } from "node:test";
import { summarize } from "../src/summary.ts";

const charge = { kind: "charge", id: "c-7", amount: 1250 } as const;
const payout = { kind: "payout", amount: 400, destination: "Main Street Bank" } as const;
const refund = { kind: "refund", amount: 300, chargeId: "c-7" } as const;

test("summary: a refund counts toward refunded only, not paidOut", () => {
  assert.deepEqual(summarize([charge, payout, refund, refund]), { charged: 1250, paidOut: 400, refunded: 600 });
  assert.deepEqual(summarize([refund]), { charged: 0, paidOut: 0, refunded: 300 });
});

test("summary: charges and payouts are unchanged", () => {
  assert.deepEqual(summarize([charge, charge, payout]), { charged: 2500, paidOut: 400, refunded: 0 });
});
