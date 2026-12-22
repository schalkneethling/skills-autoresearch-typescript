import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCartAction as typedApply, cartSummary as typedSummary, emptyCart, reorder as typedReorder } from "../src/index.ts";

// These tests check run-time behaviour only; what the types accept is checked in hidden-types.
// Calling through an untyped view keeps any precise type the solution chose from affecting them.
function loose(value: unknown): any {
  return value;
}
const applyCartAction: (cart: any, action: object) => any = loose(typedApply);
const reorder: (orderId: string, cart: any) => any = loose(typedReorder);
const cartSummary: (cart: any) => any = loose(typedSummary);

// A cart's lines as [sku, quantity] pairs, so extra properties on a line do not matter.
function linesOf(cart: any): [string, number][] {
  return cart.lines.map((line: any) => [line.sku, line.quantity]);
}

function cartWith(...lines: [string, number][]): any {
  let cart: any = emptyCart();
  for (const [sku, quantity] of lines) cart = applyCartAction(cart, { type: "add", sku, quantity });
  return cart;
}

test("an empty cart has no lines and no coupon, and each one is new", () => {
  const first = emptyCart();
  assert.deepEqual(linesOf(first), []);
  assert.equal(first.coupon, null);
  assert.notEqual(emptyCart(), first);
});

test("add appends new products and raises the quantity of ones already in the cart", () => {
  const cart = cartWith(["mug", 2], ["tote", 1], ["mug", 3], ["poster", 1]);
  assert.deepEqual(linesOf(cart), [["mug", 5], ["tote", 1], ["poster", 1]]);
});

test("remove takes out a line, and ignores a product that is not in the cart", () => {
  const cart = cartWith(["mug", 2], ["tote", 1], ["poster", 1]);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "remove", sku: "tote" })), [["mug", 2], ["poster", 1]]);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "remove", sku: "stickers" })), linesOf(cart));
});

test("setQuantity changes a line in place, removes it at 0, and ignores a product that is not in the cart", () => {
  const cart = cartWith(["mug", 2], ["tote", 1], ["poster", 1]);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "setQuantity", sku: "tote", quantity: 4 })), [
    ["mug", 2],
    ["tote", 4],
    ["poster", 1],
  ]);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: 0 })), [
    ["tote", 1],
    ["poster", 1],
  ]);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "setQuantity", sku: "stickers", quantity: 3 })), linesOf(cart));
});

test("applyCoupon replaces the coupon, removeCoupon and clear take it away", () => {
  let cart = applyCartAction(cartWith(["mug", 1]), { type: "applyCoupon", code: "WELCOME10" });
  assert.equal(cart.coupon, "WELCOME10");
  cart = applyCartAction(cart, { type: "applyCoupon", code: "STAFF25" });
  assert.equal(cart.coupon, "STAFF25");
  assert.equal(applyCartAction(cart, { type: "removeCoupon" }).coupon, null);
  assert.deepEqual(linesOf(applyCartAction(cart, { type: "removeCoupon" })), [["mug", 1]]);
  const cleared = applyCartAction(cart, { type: "clear" });
  assert.deepEqual(linesOf(cleared), []);
  assert.equal(cleared.coupon, null);
});

test("no action changes the cart it is given", () => {
  const cart = applyCartAction(cartWith(["mug", 2], ["tote", 1]), { type: "applyCoupon", code: "WELCOME10" });
  const before = JSON.stringify(cart);
  applyCartAction(cart, { type: "add", sku: "mug", quantity: 1 });
  applyCartAction(cart, { type: "add", sku: "poster", quantity: 1 });
  applyCartAction(cart, { type: "remove", sku: "tote" });
  applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: 7 });
  applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: 0 });
  applyCartAction(cart, { type: "applyCoupon", code: "STAFF25" });
  applyCartAction(cart, { type: "removeCoupon" });
  applyCartAction(cart, { type: "clear" });
  reorder("o-1003", cart);
  assert.equal(JSON.stringify(cart), before);
});

test("add refuses an unknown product or a quantity that is not a whole number of at least 1", () => {
  const cart = cartWith(["mug", 1]);
  assert.throws(() => applyCartAction(cart, { type: "add", sku: "kettle", quantity: 1 }), RangeError);
  for (const quantity of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => applyCartAction(cart, { type: "add", sku: "mug", quantity }), RangeError, String(quantity));
  }
});

test("setQuantity refuses a quantity that is not a whole number of at least 0", () => {
  const cart = cartWith(["mug", 1]);
  for (const quantity of [-1, 2.5, Number.NaN]) {
    assert.throws(() => applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity }), RangeError, String(quantity));
  }
});

test("applyCoupon refuses a code that is not a coupon", () => {
  for (const code of ["FREE", "welcome10", ""]) {
    assert.throws(() => applyCartAction(emptyCart(), { type: "applyCoupon", code }), RangeError, code);
  }
});

test("an action type the cart does not know throws a TypeError", () => {
  for (const type of ["empty", "Add", "save", undefined]) {
    assert.throws(() => applyCartAction(emptyCart(), { type, sku: "mug", quantity: 1 }), TypeError, String(type));
  }
});

test("reorder adds each line of the past order, in order, to the given cart", () => {
  const start = cartWith(["tote", 1], ["poster", 1]);
  const cart = reorder("o-1003", start);
  assert.ok(cart);
  assert.deepEqual(linesOf(cart), [["tote", 4], ["poster", 1], ["mug", 1]]);
  const fresh = reorder("o-1001", emptyCart());
  assert.ok(fresh);
  assert.deepEqual(linesOf(fresh), [["mug", 2], ["stickers", 1]]);
  assert.equal(reorder("o-9999", start), null);
});

test("cartSummary counts items, prices them and takes off the coupon", () => {
  assert.deepEqual({ ...cartSummary(emptyCart()) }, { itemCount: 0, subtotalCents: 0, discountCents: 0, totalCents: 0 });
  const cart = cartWith(["mug", 3], ["stickers", 2], ["poster", 1]);
  assert.deepEqual({ ...cartSummary(cart) }, { itemCount: 6, subtotalCents: 7_000, discountCents: 0, totalCents: 7_000 });
  const staff = applyCartAction(cart, { type: "applyCoupon", code: "STAFF25" });
  assert.deepEqual({ ...cartSummary(staff) }, { itemCount: 6, subtotalCents: 7_000, discountCents: 1_750, totalCents: 5_250 });
  // 25% of 450 is 112.5, which Math.round takes to 113.
  const half = applyCartAction(cartWith(["stickers", 1]), { type: "applyCoupon", code: "STAFF25" });
  assert.deepEqual({ ...cartSummary(half) }, { itemCount: 1, subtotalCents: 450, discountCents: 113, totalCents: 337 });
});
