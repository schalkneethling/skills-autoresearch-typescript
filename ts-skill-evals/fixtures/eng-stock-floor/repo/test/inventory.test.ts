import assert from "node:assert/strict";
import { test } from "node:test";
import { Inventory, UnknownSkuError } from "../src/index.ts";

test("receive, ship and adjust change the quantity", () => {
  const inventory = new Inventory({ widget: 10 });
  inventory.receive("widget", 5);
  inventory.ship("widget", 3);
  inventory.adjust("widget", -2);
  assert.equal(inventory.quantity("widget"), 10);
});

test("an unknown SKU is refused", () => {
  const inventory = new Inventory({ widget: 1 });
  assert.throws(() => inventory.ship("gadget", 1), UnknownSkuError);
  assert.throws(() => inventory.quantity("gadget"), UnknownSkuError);
});
