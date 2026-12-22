import { allowedActions, can } from "./access.ts";
import type { DocumentStore } from "./documents.ts";
import { FORBIDDEN, json, NOT_FOUND, text, type Response } from "./http.ts";
import type { Member } from "./members.ts";

// The host process calls these with the signed-in member and the workspace's document store.

/** Answers a request to read one document, with the actions the member may take on it. */
export function showDocument(store: DocumentStore, member: Member, id: string): Response {
  const document = store.get(id);
  if (!document) return NOT_FOUND;
  if (!can(member, "document", "view")) return FORBIDDEN;
  return json(200, { ...document, actions: allowedActions(member, "document") });
}

/** Answers a request to delete one document. */
export function deleteDocument(store: DocumentStore, member: Member, id: string): Response {
  if (store.get(id) === undefined) return NOT_FOUND;
  if (!can(member, "document", "delete")) return FORBIDDEN;
  store.remove(id);
  return text(204, "");
}
