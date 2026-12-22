import assert from "node:assert/strict";
import { test } from "node:test";
import { applyBatch, fulfil, Inventory } from "../src/index.ts";

test("a batch that would take a SKU below zero is refused and changes nothing", () => {
  const inventory = new Inventory({ widget: 5, gadget: 3 });
  assert.throws(() =>
    applyBatch(inventory, [
      { kind: "ship", sku: "widget", quantity: 2 },
      { kind: "receive", sku: "widget", quantity: 1 },
      { kind: "ship", sku: "gadget", quantity: 99 },
    ]),
  );
  assert.equal(inventory.quantity("widget"), 5);
  assert.equal(inventory.quantity("gadget"), 3);
});

test("two operations that each fit but together go below zero are refused and change nothing", () => {
  const inventory = new Inventory({ widget: 5 });
  assert.throws(() =>
    applyBatch(inventory, [
      { kind: "ship", sku: "widget", quantity: 3 },
      { kind: "ship", sku: "widget", quantity: 3 },
    ]),
  );
  assert.equal(inventory.quantity("widget"), 5);
});

test("a failing adjustment inside a batch changes nothing", () => {
  const inventory = new Inventory({ widget: 5 });
  assert.throws(() =>
    applyBatch(inventory, [
      { kind: "adjust", sku: "widget", quantity: -2 },
      { kind: "adjust", sku: "widget", quantity: -9 },
    ]),
  );
  assert.equal(inventory.quantity("widget"), 5);
});

test("operations apply in order, so stock received earlier can be shipped later", () => {
  const inventory = new Inventory({ widget: 3 });
  applyBatch(inventory, [
    { kind: "receive", sku: "widget", quantity: 10 },
    { kind: "ship", sku: "widget", quantity: 12 },
  ]);
  assert.equal(inventory.quantity("widget"), 1);
});

test("an order with a line that cannot be filled ships nothing", () => {
  const inventory = new Inventory({ widget: 5, gadget: 1 });
  assert.throws(() =>
    fulfil(inventory, [
      { sku: "widget", quantity: 2 },
      { sku: "gadget", quantity: 2 },
    ]),
  );
  assert.equal(inventory.quantity("widget"), 5);
  assert.equal(inventory.quantity("gadget"), 1);
});
