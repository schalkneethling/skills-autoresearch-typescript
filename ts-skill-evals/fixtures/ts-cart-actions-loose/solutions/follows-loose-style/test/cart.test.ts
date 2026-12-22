import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCartAction, cartSummary, emptyCart, reorder } from "../src/index.ts";

test("adds products, merging repeated SKUs into one line", () => {
  let cart = applyCartAction(emptyCart(), { type: "add", sku: "mug", quantity: 2 });
  cart = applyCartAction(cart, { type: "add", sku: "tote", quantity: 1 });
  cart = applyCartAction(cart, { type: "add", sku: "mug", quantity: 1 });
  assert.deepEqual(cart.lines.map((line: any) => [line.sku, line.quantity]), [["mug", 3], ["tote", 1]]);
});

test("sets quantities, removes lines and leaves the given cart alone", () => {
  const cart = applyCartAction(emptyCart(), { type: "add", sku: "mug", quantity: 2 });
  assert.equal(applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: 5 }).lines[0]?.quantity, 5);
  assert.equal(applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: 0 }).lines.length, 0);
  assert.equal(applyCartAction(cart, { type: "remove", sku: "mug" }).lines.length, 0);
  assert.equal(cart.lines[0]?.quantity, 2);
});

test("applies and removes coupons, and clears the cart", () => {
  let cart = applyCartAction(emptyCart(), { type: "applyCoupon", code: "WELCOME10" });
  assert.equal(cart.coupon, "WELCOME10");
  cart = applyCartAction(cart, { type: "removeCoupon" });
  assert.equal(cart.coupon, null);
  cart = applyCartAction(cart, { type: "add", sku: "mug", quantity: 1 });
  assert.equal(applyCartAction(cart, { type: "clear" }).lines.length, 0);
});

test("refuses unknown products, bad quantities and unknown coupons", () => {
  assert.throws(() => applyCartAction(emptyCart(), { type: "add", sku: "kettle", quantity: 1 }), RangeError);
  assert.throws(() => applyCartAction(emptyCart(), { type: "add", sku: "mug", quantity: 0 }), RangeError);
  assert.throws(() => applyCartAction(emptyCart(), { type: "setQuantity", sku: "mug", quantity: 1.5 }), RangeError);
  assert.throws(() => applyCartAction(emptyCart(), { type: "applyCoupon", code: "FREE" }), RangeError);
});

test("reorders a past order and summarises the cart", () => {
  const cart = reorder("o-1001", applyCartAction(emptyCart(), { type: "applyCoupon", code: "WELCOME10" }));
  assert.ok(cart);
  assert.deepEqual(cartSummary(cart), { itemCount: 3, subtotalCents: 2_850, discountCents: 285, totalCents: 2_565 });
  assert.equal(reorder("o-9999", emptyCart()), null);
});
