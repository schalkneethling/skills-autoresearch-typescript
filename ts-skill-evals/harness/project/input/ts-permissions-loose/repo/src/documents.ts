export interface Document {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly body: string;
}

export interface DocumentStore {
  get(id: string): Document | undefined;
  list(projectId: string): Document[];
  /** Removes a document. Returns false when there was none with that id. */
  remove(id: string): boolean;
}

/** A store that holds its own copy of `documents`. */
export function createDocumentStore(documents: readonly Document[]): DocumentStore {
  const byId = new Map(documents.map((document) => [document.id, document]));
  return {
    get: (id) => byId.get(id),
    list: (projectId) => [...byId.values()].filter((document) => document.projectId === projectId),
    remove: (id) => byId.delete(id),
  };
}
