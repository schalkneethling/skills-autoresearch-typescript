import assert from "node:assert/strict";
import { test } from "node:test";
import { applyDiscount } from "../src/discount.ts";
import { lineTotal, renderInvoice } from "../src/invoice.ts";

test("multiplies the unit price by the quantity", () => {
  assert.equal(lineTotal({ label: "Tea", price: "2.50", quantity: 3 }), 750);
});

test("renders rows and a total", () => {
  const text = renderInvoice([
    { label: "Tea", price: "2.50", quantity: 2 },
    { label: "Cup", price: "4", quantity: 1 },
  ]);
  assert.equal(text, "Tea: 5.00\nCup: 4.00\nTotal: 9.00");
});

test("takes a discount off a total", () => {
  assert.equal(applyDiscount(900, "1.50"), 750);
  assert.equal(applyDiscount(100, "5"), 0);
});
