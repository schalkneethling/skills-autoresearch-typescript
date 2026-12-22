import assert from "node:assert/strict";
import { test } from "node:test";
import { indexEntries, postPath } from "../src/index.ts";

test("a post path is the slug of its title under /posts/", () => {
  assert.equal(postPath("Hello, World"), "/posts/hello-world");
});

test("the index links every title in order", () => {
  assert.deepEqual(indexEntries(["First Post", "Second Post"]), [
    { title: "First Post", href: "/posts/first-post" },
    { title: "Second Post", href: "/posts/second-post" },
  ]);
});
