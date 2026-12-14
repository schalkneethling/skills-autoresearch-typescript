import assert from "node:assert/strict";
import { test } from "node:test";
import { formatPrice, parsePrice } from "../src/index.ts";

test("reads whole and decimal prices as cents", () => {
  assert.equal(parsePrice("12"), 1200);
  assert.equal(parsePrice(" 12.50 "), 1250);
});

test("gives undefined for text that is not a price", () => {
  assert.equal(parsePrice("twelve"), undefined);
});

test("formats cents as a price", () => {
  assert.equal(formatPrice(1250), "12.50");
});
