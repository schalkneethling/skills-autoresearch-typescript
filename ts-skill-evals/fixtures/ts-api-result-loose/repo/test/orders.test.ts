import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, orderSummary, statusLabel } from "../src/index.ts";

test("formats cents with their currency", () => {
  assert.equal(formatMoney(1999, "EUR"), "19.99 EUR");
  assert.equal(formatMoney(0, "USD"), "0.00 USD");
});

test("labels each order status", () => {
  assert.equal(statusLabel("shipped"), "Shipped");
  assert.equal(statusLabel("cancelled"), "Cancelled");
});

test("summarises an order in one line", () => {
  const order = { id: "A1", status: "shipped", totalCents: 1999, currency: "EUR" };
  assert.equal(orderSummary(order), "Order A1: Shipped, 19.99 EUR");
});
