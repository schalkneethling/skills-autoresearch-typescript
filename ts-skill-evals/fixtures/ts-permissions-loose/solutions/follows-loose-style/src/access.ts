import { isAction, RESOURCES, ROLES } from "./permissions.ts";

function actionsOf(resource: string): string[] {
  const actions = (RESOURCES as Record<string, string[]>)[resource];
  if (!actions) throw new TypeError("Unknown resource: " + resource);
  return actions;
}

/** Whether the member's role grants `action` on `resource`. */
export function can(member: any, resource: string, action: string): boolean {
  actionsOf(resource);
  if (!isAction(resource, action)) throw new TypeError(resource + " has no action " + action);
  const grants = ROLES[member.role]?.[resource] ?? [];
  return grants.includes(action);
}

/** The actions of `resource` that the member's role grants, in the order RESOURCES lists them. */
export function allowedActions(member: any, resource: string): string[] {
  const grants = ROLES[member.role]?.[resource] ?? [];
  return actionsOf(resource).filter((action) => grants.includes(action));
}
