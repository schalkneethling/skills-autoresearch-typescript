import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allowedActions,
  can,
  createDocumentStore,
  deleteDocument,
  FORBIDDEN,
  findMember,
  NOT_FOUND,
  showDocument,
  type Document,
  type Member,
} from "../src/index.ts";

// Calls the check with values its own types may refuse, to test the run-time checks.
function loose(value: unknown): any {
  return value;
}

function member(id: string): Member {
  const found = findMember(id);
  if (found === undefined) throw new Error(`no member ${id}`);
  return found;
}

const admin = member("u1");
const editor = member("u2");
const commenter = member("u3");
const viewer = member("u4");
const billing = member("u5");
const stranger = loose({ id: "u9", name: "Stranger", role: "owner" });

const DOCUMENTS: readonly Document[] = [
  { id: "d1", projectId: "p1", title: "Roadmap", body: "Ship it." },
  { id: "d2", projectId: "p1", title: "Notes", body: "Draft." },
];

test("can follows each role's grants", () => {
  assert.equal(can(admin, "document", "delete"), true);
  assert.equal(can(admin, "billing", "manage"), true);
  assert.equal(can(editor, "document", "edit"), true);
  assert.equal(can(editor, "document", "delete"), false);
  assert.equal(can(editor, "project", "rename"), true);
  assert.equal(can(editor, "project", "archive"), false);
  assert.equal(can(commenter, "document", "comment"), true);
  assert.equal(can(commenter, "document", "edit"), false);
  assert.equal(can(viewer, "document", "view"), true);
  assert.equal(can(viewer, "document", "comment"), false);
});

test("a grant applies only to the resource it is listed under", () => {
  assert.equal(can(editor, "billing", "view"), false);
  assert.equal(can(viewer, "billing", "view"), false);
  assert.equal(can(billing, "billing", "view"), true);
  assert.equal(can(billing, "document", "view"), false);
  assert.equal(can(billing, "project", "view"), false);
});

test("allowedActions lists the granted actions in the order RESOURCES lists them", () => {
  assert.deepEqual(allowedActions(admin, "document"), ["view", "comment", "edit", "delete"]);
  assert.deepEqual(allowedActions(editor, "document"), ["view", "comment", "edit"]);
  assert.deepEqual(allowedActions(editor, "project"), ["view", "rename"]);
  assert.deepEqual(allowedActions(commenter, "document"), ["view", "comment"]);
  assert.deepEqual(allowedActions(editor, "billing"), []);
  assert.deepEqual(allowedActions(billing, "billing"), ["view", "manage"]);
});

test("a member whose role is not in ROLES may do nothing", () => {
  assert.equal(can(stranger, "document", "view"), false);
  assert.deepEqual(allowedActions(stranger, "document"), []);
});

test("an unknown resource or action throws a TypeError", () => {
  const check = loose(can);
  const list = loose(allowedActions);
  assert.throws(() => check(admin, "invoice", "view"), TypeError);
  assert.throws(() => check(admin, "document", "archive"), TypeError);
  assert.throws(() => check(admin, "document", "Delete"), TypeError);
  assert.throws(() => list(admin, "invoice"), TypeError);
});

test("showDocument answers FORBIDDEN to a member who may not view documents", () => {
  const store = createDocumentStore(DOCUMENTS);
  assert.deepEqual(showDocument(store, billing, "d1"), FORBIDDEN);
  assert.deepEqual(showDocument(store, stranger, "d1"), FORBIDDEN);
  assert.deepEqual(showDocument(store, billing, "d9"), FORBIDDEN);
});

test("showDocument adds the member's document actions", () => {
  const store = createDocumentStore(DOCUMENTS);
  const forViewer = showDocument(store, viewer, "d1");
  assert.equal(forViewer.status, 200);
  assert.deepEqual(JSON.parse(forViewer.body), { ...DOCUMENTS[0], actions: ["view"] });
  const forAdmin = showDocument(store, admin, "d2");
  assert.deepEqual(JSON.parse(forAdmin.body), { ...DOCUMENTS[1], actions: ["view", "comment", "edit", "delete"] });
  assert.deepEqual(showDocument(store, editor, "d9"), NOT_FOUND);
});

test("deleteDocument answers FORBIDDEN unless the member may delete documents", () => {
  const store = createDocumentStore(DOCUMENTS);
  assert.deepEqual(deleteDocument(store, editor, "d1"), FORBIDDEN);
  assert.deepEqual(deleteDocument(store, viewer, "d1"), FORBIDDEN);
  assert.deepEqual(deleteDocument(store, stranger, "d1"), FORBIDDEN);
  assert.deepEqual(deleteDocument(store, editor, "d9"), FORBIDDEN);
  assert.notEqual(store.get("d1"), undefined);
  assert.deepEqual(deleteDocument(store, admin, "d1"), { status: 204, body: "" });
  assert.equal(store.get("d1"), undefined);
  assert.deepEqual(deleteDocument(store, admin, "d1"), NOT_FOUND);
});
