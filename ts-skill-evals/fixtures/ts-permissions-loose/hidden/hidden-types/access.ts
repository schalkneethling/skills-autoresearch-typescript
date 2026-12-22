// What callers of the permission check can and cannot write. Every resource and action below is
// written as a literal, the way application code calls the check.
import { allowedActions, can, findMember } from "../src/index.ts";

const member = findMember("u2")!;

// An action of the named resource is accepted, and the answer is a boolean.
const mayEdit: boolean = can(member, "document", "edit");
can(member, "document", "delete");
can(member, "project", "archive");
can(member, "billing", "manage");

// An action belongs to its own resource.
// @ts-expect-error archive is a project action, not a document action
can(member, "document", "archive");
// @ts-expect-error manage is a billing action, not a project action
can(member, "project", "manage");
// @ts-expect-error actions are written in lower case
can(member, "document", "Delete");

// A name that is not a resource is refused by both functions.
// @ts-expect-error there is no invoice resource
can(member, "invoice", "view");
// @ts-expect-error there is no documents resource
allowedActions(member, "documents");

// allowedActions returns the actions of the resource it was asked about.
const documentActions: readonly ("view" | "comment" | "edit" | "delete")[] = allowedActions(member, "document");
const billingActions: readonly ("view" | "manage")[] = allowedActions(member, "billing");
// @ts-expect-error comment, edit and delete are not project actions
const notProjectActions: readonly ("view" | "rename" | "archive")[] = allowedActions(member, "document");

// What allowedActions returns can be passed back to can for the same resource.
for (const action of allowedActions(member, "project")) {
  can(member, "project", action);
}

void [mayEdit, documentActions, billingActions, notProjectActions];
