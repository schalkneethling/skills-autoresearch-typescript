import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp, createRouter, NOT_FOUND, text } from "../src/index.ts";

test("passes the decoded named segments and the query to the handler", () => {
  const router = createRouter();
  router.get("/users/:userId", ({ params, query }) => text(200, `${params.userId}|${query.get("tab") ?? ""}`));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/a%20b?tab=posts" }), text(200, "a b|posts"));
});

test("matches whole paths only", () => {
  const router = createRouter();
  router.get("/users/:userId", () => text(200, "user"));
  for (const url of ["/users/", "/users/7/posts", "/accounts/7"]) {
    assert.deepEqual(router.handle({ method: "GET", url }), NOT_FOUND, url);
  }
});

test("the app serves users and their posts", () => {
  const app = createApp();
  assert.deepEqual(app.handle({ method: "GET", url: "/health" }), text(200, "ok"));
  assert.equal(app.handle({ method: "GET", url: "/users/1" }).status, 200);
  assert.equal(app.handle({ method: "GET", url: "/users/1/posts/10" }).status, 200);
  assert.deepEqual(app.handle({ method: "GET", url: "/users/2/posts/10" }), NOT_FOUND);
});
