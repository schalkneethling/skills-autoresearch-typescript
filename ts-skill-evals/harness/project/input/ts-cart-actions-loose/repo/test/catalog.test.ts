import assert from "node:assert/strict";
import { test } from "node:test";
import { findCoupon, findOrder, findProduct, formatCents, priceOf } from "../src/index.ts";

test("finds products and their prices by SKU", () => {
  assert.equal(findProduct("mug")?.name, "Enamel mug");
  assert.equal(priceOf("poster"), 2_500);
  assert.equal(findProduct("kettle"), null);
});

test("finds coupons by their exact code", () => {
  assert.equal(findCoupon("WELCOME10")?.percentOff, 10);
  assert.equal(findCoupon("welcome10"), null);
});

test("finds past orders by id", () => {
  assert.equal(findOrder("o-1002")?.lines.length, 1);
  assert.equal(findOrder("o-9999"), null);
});

test("formats cents as dollars", () => {
  assert.equal(formatCents(1_250), "$12.50");
  assert.equal(formatCents(0), "$0.00");
  assert.equal(formatCents(-400), "-$4.00");
});
