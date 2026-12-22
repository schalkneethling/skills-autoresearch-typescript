import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp, createRouter, findPost, findUser, json, NOT_FOUND, text } from "../src/index.ts";

test("gives the handler each named segment, decoded", () => {
  const router = createRouter();
  router.get("/users/:userId/posts/:postId", ({ params }) => text(200, JSON.stringify(params)));
  const response = router.handle({ method: "GET", url: "/users/a%20b/posts/x%2Fy" });
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(response.body), { userId: "a b", postId: "x/y" });
});

test("gives the handler the query string, or an empty one", () => {
  const router = createRouter();
  router.get("/search", ({ query }) => text(200, `${query.get("q") ?? "-"}:${[...query.keys()].length}`));
  assert.deepEqual(router.handle({ method: "GET", url: "/search?q=ada&page=2" }), text(200, "ada:2"));
  assert.deepEqual(router.handle({ method: "GET", url: "/search" }), text(200, "-:0"));
});

test("a pattern without named segments matches only its own path", () => {
  const router = createRouter();
  router.get("/health", () => text(200, "ok"));
  assert.deepEqual(router.handle({ method: "GET", url: "/health" }), text(200, "ok"));
  assert.deepEqual(router.handle({ method: "GET", url: "/health?verbose=1" }), text(200, "ok"));
  assert.deepEqual(router.handle({ method: "GET", url: "/healthz" }), NOT_FOUND);
  assert.deepEqual(router.handle({ method: "GET", url: "/health/deep" }), NOT_FOUND);
});

test("matches the whole path, with a non-empty value for each named segment", () => {
  const router = createRouter();
  router.get("/users/:userId", () => text(200, "user"));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/7" }), text(200, "user"));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/7?tab=posts" }), text(200, "user"));
  for (const url of ["/users/", "/users", "/users/7/posts", "/accounts/7", "/api/users/7"]) {
    assert.deepEqual(router.handle({ method: "GET", url }), NOT_FOUND, url);
  }
});

test("matches the method", () => {
  const router = createRouter();
  router.post("/users/:userId", () => text(201, "posted"));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/1" }), NOT_FOUND);
  assert.deepEqual(router.handle({ method: "POST", url: "/users/1" }), text(201, "posted"));
});

test("the first registered route that matches wins", () => {
  const router = createRouter();
  router.get("/users/me", () => text(200, "me"));
  router.get("/users/:userId", ({ params }) => text(200, `user ${params.userId}`));
  router.get("/users/:other", () => text(200, "never reached"));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/me" }), text(200, "me"));
  assert.deepEqual(router.handle({ method: "GET", url: "/users/9" }), text(200, "user 9"));
});

test("answers NOT_FOUND when nothing is registered", () => {
  assert.deepEqual(createRouter().handle({ method: "GET", url: "/" }), NOT_FOUND);
});

test("the app serves the health check", () => {
  assert.deepEqual(createApp().handle({ method: "GET", url: "/health" }), text(200, "ok"));
});

test("the app serves users, and NOT_FOUND for unknown ones", () => {
  const app = createApp();
  assert.deepEqual(app.handle({ method: "GET", url: "/users/1" }), json(200, findUser("1")));
  assert.deepEqual(app.handle({ method: "GET", url: "/users/2?tab=posts" }), json(200, findUser("2")));
  assert.deepEqual(app.handle({ method: "GET", url: "/users/404" }), NOT_FOUND);
});

test("the app serves a post only under its author", () => {
  const app = createApp();
  assert.deepEqual(app.handle({ method: "GET", url: "/users/1/posts/10" }), json(200, findPost("1", "10")));
  assert.deepEqual(app.handle({ method: "GET", url: "/users/2/posts/11" }), json(200, findPost("2", "11")));
  assert.deepEqual(app.handle({ method: "GET", url: "/users/2/posts/10" }), NOT_FOUND);
  assert.deepEqual(app.handle({ method: "GET", url: "/users/1/posts/99" }), NOT_FOUND);
});

test("the app answers only GET", () => {
  assert.deepEqual(createApp().handle({ method: "POST", url: "/users/1" }), NOT_FOUND);
});
