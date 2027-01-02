import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPath, postLink, ROUTES, userLink } from "../src/index.ts";

test("fills in every named segment", () => {
  assert.equal(buildPath(ROUTES.userPost, { userId: "1", postId: "10" }), "/users/1/posts/10");
});

test("leaves a pattern without named segments as it is", () => {
  assert.equal(buildPath(ROUTES.health, {}), "/health");
});

test("encodes values so they stay inside their segment", () => {
  assert.equal(buildPath(ROUTES.user, { userId: "a b/c" }), "/users/a%20b%2Fc");
});

test("links use the shared route patterns", () => {
  assert.equal(userLink("2"), "/users/2");
  assert.equal(postLink("2", "11"), "/users/2/posts/11");
});

test("a misspelt parameter name does not compile", () => {
  // @ts-expect-error the pattern names userId, not id
  assert.throws(() => buildPath(ROUTES.user, { id: "1" }), TypeError);
});
