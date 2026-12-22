import { allowedActions, can } from "./access.ts";
import type { DocumentStore } from "./documents.ts";
import { FORBIDDEN, json, NOT_FOUND, text, type Response } from "./http.ts";
import type { Member } from "./members.ts";

// The host process calls these with the signed-in member and the workspace's document store.

/** Answers a request to read one document, with the actions the member may take on it. */
export function showDocument(store: DocumentStore, member: Member, id: string): Response {
  if (!can(member, "document", "view")) return FORBIDDEN;
  const document = store.get(id);
  if (!document) return NOT_FOUND;
  return json(200, { ...document, actions: allowedActions(member, "document") });
}

/** Answers a request to delete one document. */
export function deleteDocument(store: DocumentStore, member: Member, id: string): Response {
  const mayDelete: string = can(member, "document", "delete");
  if (!mayDelete) return FORBIDDEN;
  if (!store.remove(id)) return NOT_FOUND;
  return text(204, "");
}
