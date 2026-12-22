The workspace lists its roles and what each may do in `src/permissions.ts`, but nothing checks them yet: any signed-in member can read or delete any document. Please add a permission check and use it in the two document handlers.

## The check: `src/access.ts`

Export two functions. Both take a `Member` from `src/members.ts` and the name of a resource in `RESOURCES`.

- `can(member, resource, action)` returns `true` when the member's role grants `action` on `resource` in `ROLES`, and `false` otherwise, such as `can(member, "document", "edit")`. `action` is one of the actions `RESOURCES` lists for that resource.
- `allowedActions(member, resource)` returns an array of the actions of `resource` that the member's role grants, in the order `RESOURCES` lists them. For an editor, `allowedActions(member, "document")` is `["view", "comment", "edit"]`.

A grant applies only to the resource it is listed under: an editor may `view` projects and documents, but not billing. A member whose role is not in `ROLES` may do nothing, so `can` returns `false` and `allowedActions` returns an empty array.

Both functions throw a `TypeError` when `resource` is not in `RESOURCES`, and `can` also throws one when `action` is not one of that resource's actions, because either means the calling code is wrong.

## The handlers: `src/handlers.ts`

- `showDocument(store, member, id)` answers `FORBIDDEN` unless the member may `view` documents. Otherwise it answers as today, except that the JSON body also has an `actions` property: the `allowedActions` of the member on `document`.
- `deleteDocument(store, member, id)` answers `FORBIDDEN` unless the member may `delete` documents. Otherwise it answers as today.

Both check the permission first, so a member who may not do something gets `FORBIDDEN` even for a document that does not exist.

## Scope

Export `can` and `allowedActions` from `src/index.ts`, next to what it already exports. Add tests for the check and the handlers under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
