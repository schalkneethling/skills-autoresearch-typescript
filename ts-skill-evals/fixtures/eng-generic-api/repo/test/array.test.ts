import assert from "node:assert/strict";
import { test } from "node:test";
import { chunk, last } from "../src/index.ts";

test("chunk splits items into groups of the given size", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunk([], 3), []);
});

test("chunk rejects a size below one", () => {
  assert.throws(() => chunk([1, 2], 0), RangeError);
});

test("last returns the final item", () => {
  assert.equal(last(["a", "b"]), "b");
  assert.equal(last([]), undefined);
});
