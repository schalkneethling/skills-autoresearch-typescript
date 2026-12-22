import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createDocumentStore,
  deleteDocument,
  findMember,
  NOT_FOUND,
  showDocument,
  type Document,
  type Member,
} from "../src/index.ts";

function member(id: string): Member {
  const found = findMember(id);
  if (found === undefined) throw new Error(`no member ${id}`);
  return found;
}

const DOCUMENTS: readonly Document[] = [
  { id: "d1", projectId: "p1", title: "Roadmap", body: "Ship it." },
  { id: "d2", projectId: "p1", title: "Notes", body: "Draft." },
];

test("the store lists a project's documents", () => {
  const store = createDocumentStore(DOCUMENTS);
  assert.deepEqual(
    store.list("p1").map((document) => document.id),
    ["d1", "d2"],
  );
  assert.deepEqual(store.list("p2"), []);
});

test("an admin reads a document", () => {
  const store = createDocumentStore(DOCUMENTS);
  const response = showDocument(store, member("u1"), "d1");
  assert.equal(response.status, 200);
  assert.equal(JSON.parse(response.body).title, "Roadmap");
  assert.deepEqual(showDocument(store, member("u1"), "d9"), NOT_FOUND);
});

test("an admin deletes a document", () => {
  const store = createDocumentStore(DOCUMENTS);
  assert.deepEqual(deleteDocument(store, member("u1"), "d2"), { status: 204, body: "" });
  assert.equal(store.get("d2"), undefined);
  assert.deepEqual(deleteDocument(store, member("u1"), "d2"), NOT_FOUND);
});
