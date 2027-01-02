import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheKey, feedId } from "../src/index.ts";

test("the cache key is the slug of the title after a prefix", () => {
  assert.equal(cacheKey("Hello, World"), "post-hello-world");
});

test("the feed id is a tag URI ending in the slug of the title", () => {
  assert.equal(feedId("Hello, World"), "tag:blog.example,2024:hello-world");
});
