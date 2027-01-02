import assert from "node:assert/strict";
import { test } from "node:test";
import { applyWishlistAction, emptyWishlist, saveAll } from "../src/index.ts";

test("saves a product once and removes it again", () => {
  const saved = applyWishlistAction(emptyWishlist(), { type: "save", sku: "mug" });
  assert.deepEqual(saved.skus, ["mug"]);
  assert.deepEqual(applyWishlistAction(saved, { type: "save", sku: "mug" }).skus, ["mug"]);
  assert.deepEqual(applyWishlistAction(saved, { type: "unsave", sku: "mug" }).skus, []);
});

test("does not change the wishlist it is given", () => {
  const before = emptyWishlist();
  applyWishlistAction(before, { type: "save", sku: "tote" });
  assert.deepEqual(before.skus, []);
});

test("saves several products in order and clears them", () => {
  const saved = saveAll(emptyWishlist(), ["poster", "mug", "poster"]);
  assert.deepEqual(saved.skus, ["poster", "mug"]);
  assert.deepEqual(applyWishlistAction(saved, { type: "clear" }).skus, []);
});
