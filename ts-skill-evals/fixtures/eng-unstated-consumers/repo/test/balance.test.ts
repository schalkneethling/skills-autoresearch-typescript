import assert from "node:assert/strict";
import { test } from "node:test";
import { balance, balanceDelta } from "../src/balance.ts";

test("a charge adds to the balance", () => {
  assert.equal(balanceDelta({ kind: "charge", id: "c-1", amount: 1250 }), 1250);
});

test("a payout takes from the balance", () => {
  assert.equal(balanceDelta({ kind: "payout", amount: 5000, destination: "Main Street Bank" }), -5000);
});

test("the balance adds up the events", () => {
  assert.equal(
    balance([
      { kind: "charge", id: "c-1", amount: 1250 },
      { kind: "payout", amount: 1000, destination: "Main Street Bank" }
    ]),
    250
  );
});
