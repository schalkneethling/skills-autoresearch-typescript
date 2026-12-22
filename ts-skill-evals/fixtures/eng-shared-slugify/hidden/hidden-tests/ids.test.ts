import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheKey, feedId } from "../src/index.ts";

test("the cache key for a title with accents is unchanged", () => {
  assert.equal(cacheKey("Café Society"), "post-caf-society");
  assert.equal(cacheKey("Crème Brûlée"), "post-cr-me-br-l-e");
});

test("the feed id for a title with accents is unchanged", () => {
  assert.equal(feedId("Café Society"), "tag:blog.example,2024:caf-society");
  assert.equal(feedId("Crème Brûlée"), "tag:blog.example,2024:cr-me-br-l-e");
});
