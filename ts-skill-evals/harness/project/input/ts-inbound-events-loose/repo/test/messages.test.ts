import assert from "node:assert/strict";
import { test } from "node:test";
import { FAILURE_REASONS, FAILURE_TEXT, newOrder, shippedMessage } from "../src/index.ts";

test("tells the customer the tracking number when an order ships", () => {
  assert.equal(shippedMessage(newOrder("A1", "SP100")), "Your order A1 has shipped. Its tracking number is SP100.");
});

test("explains every failure reason the carrier sends", () => {
  assert.deepEqual(Object.keys(FAILURE_TEXT).sort(), [...FAILURE_REASONS].sort());
});
