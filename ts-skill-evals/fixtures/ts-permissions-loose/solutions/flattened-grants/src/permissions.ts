/**
 * Every kind of resource in a workspace, with the actions that can be taken on it.
 */
export const RESOURCES = {
  project: ["view", "rename", "archive"],
  document: ["view", "comment", "edit", "delete"],
  billing: ["view", "manage"],
} as const;

/** The name of a resource, such as `"document"`. */
export type Resource = keyof typeof RESOURCES;

/** The actions of one resource. `ActionOf<"billing">` is `"view" | "manage"`. */
export type ActionOf<R extends Resource> = (typeof RESOURCES)[R][number];

/**
 * What each role may do: for each resource, the actions the role is granted.
 * A resource that a role does not list grants it nothing.
 */
export const ROLES: Record<string, any> = {
  viewer: { project: ["view"], document: ["view"] },
  commenter: { project: ["view"], document: ["view", "comment"] },
  editor: { project: ["view", "rename"], document: ["view", "comment", "edit"] },
  billing: { billing: ["view", "manage"] },
  admin: {
    project: ["view", "rename", "archive"],
    document: ["view", "comment", "edit", "delete"],
    billing: ["view", "manage"],
  },
};

/** The names of every resource, in the order they are defined. */
export function resourceNames(): string[] {
  return Object.keys(RESOURCES);
}

/** Whether `action` is one of the actions of `resource`, such as `isAction("document", "edit")`. */
export function isAction(resource: string, action: string): boolean {
  const actions: readonly string[] | undefined = isResource(resource) ? RESOURCES[resource] : undefined;
  return actions !== undefined && actions.includes(action);
}

export function isResource(name: string): name is Resource {
  return Object.hasOwn(RESOURCES, name);
}
