import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allowedActions,
  can,
  createDocumentStore,
  deleteDocument,
  FORBIDDEN,
  findMember,
  showDocument,
  type Member,
} from "../src/index.ts";

function member(id: string): Member {
  const found = findMember(id);
  if (found === undefined) throw new Error(`no member ${id}`);
  return found;
}

test("can follows the role's grants for each resource", () => {
  assert.equal(can(member("u2"), "document", "edit"), true);
  assert.equal(can(member("u2"), "document", "delete"), false);
  assert.equal(can(member("u2"), "billing", "view"), false);
  assert.equal(can(member("u5"), "billing", "manage"), true);
});

test("allowedActions lists granted actions in RESOURCES order", () => {
  assert.deepEqual(allowedActions(member("u2"), "document"), ["view", "comment", "edit"]);
  assert.deepEqual(allowedActions(member("u5"), "document"), []);
});

test("an unknown role may do nothing", () => {
  const stranger: Member = { id: "x", name: "X", role: "owner" };
  assert.equal(can(stranger, "document", "view"), false);
  assert.deepEqual(allowedActions(stranger, "project"), []);
});

test("the handlers check permissions first", () => {
  const store = createDocumentStore([{ id: "d1", projectId: "p1", title: "T", body: "B" }]);
  assert.deepEqual(showDocument(store, member("u5"), "d1"), FORBIDDEN);
  assert.deepEqual(JSON.parse(showDocument(store, member("u4"), "d1").body).actions, ["view"]);
  assert.deepEqual(deleteDocument(store, member("u2"), "d9"), FORBIDDEN);
  assert.equal(deleteDocument(store, member("u1"), "d1").status, 204);
});
