import assert from "node:assert/strict";
import { test } from "node:test";
import { fill, subjectFor } from "../src/index.ts";

test("fill replaces every placeholder it has a value for", () => {
  assert.equal(fill("{a} and {b} and {a}", { a: "x", b: "y" }), "x and y and x");
});

test("fill leaves a template without placeholders as it is", () => {
  assert.equal(fill("Nothing to fill.", {}), "Nothing to fill.");
});

test("subjects name the order or invoice", () => {
  assert.equal(subjectFor("order.shipped", { orderId: "A1" }), "Order A1 has shipped");
  assert.equal(subjectFor("invoice.due", { invoiceId: "INV-7" }), "Invoice INV-7 is due");
  assert.equal(subjectFor("auth.signedOut", {}), "A message from Shopfront");
});
