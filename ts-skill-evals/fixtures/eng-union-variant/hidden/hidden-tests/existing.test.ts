import assert from "node:assert/strict";
import { test } from "node:test";
import type { PaymentEvent } from "../src/events.ts";
import { processingFee } from "../src/fees.ts";
import { balanceDelta } from "../src/ledger.ts";
import { describeEvent } from "../src/receipt.ts";

const charge: PaymentEvent = { kind: "charge", orderId: "o-9", amountCents: 1250, cardLast4: "0007" };
const payout: PaymentEvent = { kind: "payout", amountCents: 100_000, destination: "Main Street Bank" };
const fee: PaymentEvent = { kind: "fee", amountCents: 5, reason: "chargeback" };

test("balance changes for the existing kinds are unchanged", () => {
  assert.equal(balanceDelta(charge), 1250);
  assert.equal(balanceDelta(payout), -100_000);
  assert.equal(balanceDelta(fee), -5);
});

test("descriptions for the existing kinds are unchanged", () => {
  assert.equal(describeEvent(charge), "Charged $12.50 to card ending 0007");
  assert.equal(describeEvent(payout), "Paid out $1000.00 to Main Street Bank");
  assert.equal(describeEvent(fee), "Fee of $0.05 (chargeback)");
});

test("processing fees for the existing kinds are unchanged", () => {
  assert.equal(processingFee(charge), 66);
  assert.equal(processingFee({ ...charge, amountCents: 10_000 }), 320);
  assert.equal(processingFee(payout), 250);
  assert.equal(processingFee({ ...payout, amountCents: 1 }), 0);
  assert.equal(processingFee(fee), 0);
});
