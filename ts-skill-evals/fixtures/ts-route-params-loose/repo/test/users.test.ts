import assert from "node:assert/strict";
import { test } from "node:test";
import { findPost, findUser } from "../src/index.ts";

test("finds a user by id", () => {
  assert.equal(findUser("1")?.name, "Ada Lovelace");
  assert.equal(findUser("404"), undefined);
});

test("finds a post only under its author", () => {
  assert.equal(findPost("1", "10")?.title, "Notes on the Analytical Engine");
  assert.equal(findPost("2", "10"), undefined);
});
