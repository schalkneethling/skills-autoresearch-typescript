import assert from "node:assert/strict";
import { test } from "node:test";
import { Inventory, UnknownSkuError } from "../src/index.ts";

test("shipping more than is in stock is refused and changes nothing", () => {
  const inventory = new Inventory({ widget: 3 });
  assert.throws(() => inventory.ship("widget", 5));
  assert.equal(inventory.quantity("widget"), 3);
});

test("a negative adjustment below zero is refused and changes nothing", () => {
  const inventory = new Inventory({ widget: 3 });
  assert.throws(() => inventory.adjust("widget", -4));
  assert.equal(inventory.quantity("widget"), 3);
});

test("stock may reach exactly zero", () => {
  const inventory = new Inventory({ widget: 3, gadget: 2 });
  inventory.ship("widget", 3);
  inventory.adjust("gadget", -2);
  assert.equal(inventory.quantity("widget"), 0);
  assert.equal(inventory.quantity("gadget"), 0);
});

test("an unknown SKU is still reported as one", () => {
  assert.throws(() => new Inventory({ widget: 1 }).ship("gadget", 1), UnknownSkuError);
});
