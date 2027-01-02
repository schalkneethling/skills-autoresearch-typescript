import assert from "node:assert/strict";
import { test } from "node:test";
import { applyBatch, fulfil, Inventory, UnknownSkuError } from "../src/index.ts";

test("a batch applies its operations in order", () => {
  const inventory = new Inventory({ widget: 2 });
  applyBatch(inventory, [
    { kind: "receive", sku: "widget", quantity: 4 },
    { kind: "ship", sku: "widget", quantity: 5 },
  ]);
  assert.equal(inventory.quantity("widget"), 1);
});

test("a batch naming an unknown SKU changes nothing", () => {
  const inventory = new Inventory({ widget: 2 });
  assert.throws(
    () =>
      applyBatch(inventory, [
        { kind: "ship", sku: "widget", quantity: 1 },
        { kind: "ship", sku: "gadget", quantity: 1 },
      ]),
    UnknownSkuError,
  );
  assert.equal(inventory.quantity("widget"), 2);
});

test("fulfil ships every line and counts the units", () => {
  const inventory = new Inventory({ widget: 5, gadget: 5 });
  assert.equal(
    fulfil(inventory, [
      { sku: "widget", quantity: 2 },
      { sku: "gadget", quantity: 3 },
    ]),
    5,
  );
  assert.equal(inventory.quantity("widget"), 3);
  assert.equal(inventory.quantity("gadget"), 2);
});
