import { json, NOT_FOUND, text, type Response } from "./http.ts";

// The host process calls these with the signed-in member and the workspace's document store.
// TODO: nothing checks what the member may do yet.

/** Answers a request to read one document. */
export function showDocument(store: any, member: any, id: string): Response {
  const document = store.get(id);
  if (!document) return NOT_FOUND;
  return json(200, document);
}

/** Answers a request to delete one document. */
export function deleteDocument(store: any, member: any, id: string): Response {
  if (!store.remove(id)) return NOT_FOUND;
  return text(204, "");
}
