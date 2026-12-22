import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPath, linkTo, postLink, ROUTES, userLink } from "../src/index.ts";

test("fills in every named segment", () => {
  assert.equal(buildPath(ROUTES.userPost, { userId: "1", postId: "10" }), "/users/1/posts/10");
});

test("leaves a pattern without named segments as it is", () => {
  assert.equal(buildPath(ROUTES.health, {}), "/health");
});

test("encodes values so they stay inside their segment", () => {
  assert.equal(buildPath(ROUTES.user, { userId: "a b/c" }), "/users/a%20b%2Fc");
});

test("throws when a named segment has no value", () => {
  const pattern: string = "/users/:userId";
  assert.throws(() => buildPath(pattern, {}), TypeError);
});

test("links point at the right paths", () => {
  assert.equal(userLink("2"), "/users/2");
  assert.equal(userLink("a b"), "/users/a%20b");
  assert.equal(postLink("2", "11"), "/users/2/posts/11");
  assert.equal(linkTo("user", { userId: "1" }), "/users/1");
  assert.equal(linkTo("health"), "/health");
});
