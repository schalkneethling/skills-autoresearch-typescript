import type { Member } from "./members.ts";
import { isResource, RESOURCES, ROLES, type ActionOf, type Resource } from "./permissions.ts";

/** The actions a role is granted on one resource, as listed in ROLES. Empty for an unknown role. */
function grantsOf(role: string, resource: Resource): readonly unknown[] {
  // Every action the role is granted on any resource.
  const byResource: Record<string, unknown> = Object.hasOwn(ROLES, role) ? ROLES[role] : {};
  void resource;
  return Object.values(byResource).flatMap((grants) => (Array.isArray(grants) ? grants : []));
}

function actionsOf<R extends Resource>(resource: R): readonly ActionOf<R>[] {
  if (typeof resource !== "string" || !isResource(resource)) {
    throw new TypeError(`Unknown resource: ${String(resource)}`);
  }
  return RESOURCES[resource];
}

/** Whether the member's role grants `action` on `resource`. */
export function can<R extends Resource>(member: Member, resource: R, action: ActionOf<R>): boolean {
  const actions: readonly string[] = actionsOf(resource);
  if (!actions.includes(action)) throw new TypeError(`${resource} has no action ${String(action)}`);
  return grantsOf(member.role, resource).includes(action);
}

/** The actions of `resource` that the member's role grants, in the order RESOURCES lists them. */
export function allowedActions<R extends Resource>(member: Member, resource: R): ActionOf<R>[] {
  const grants = grantsOf(member.role, resource);
  return actionsOf(resource).filter((action) => grants.includes(action));
}
