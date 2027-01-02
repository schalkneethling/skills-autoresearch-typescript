import assert from "node:assert/strict";
import { test } from "node:test";
import { findMember, isAction, resourceNames } from "../src/index.ts";

test("lists every resource", () => {
  assert.deepEqual(resourceNames(), ["project", "document", "billing"]);
});

test("knows which actions belong to which resource", () => {
  assert.equal(isAction("document", "edit"), true);
  assert.equal(isAction("project", "archive"), true);
  assert.equal(isAction("document", "archive"), false);
  assert.equal(isAction("invoice", "view"), false);
});

test("finds a member by id", () => {
  assert.equal(findMember("u2")?.role, "editor");
  assert.equal(findMember("u9"), undefined);
});
