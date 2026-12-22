import { catalog } from "../generated/catalog.ts";
import { UnknownPlanError } from "./errors.ts";

/** The id of a plan in the catalog. Follows the catalog, so a new plan needs no change here. */
export type PlanId = (typeof catalog)[number]["id"];

const plansById: Record<string, (typeof catalog)[number]> = {};
for (const plan of catalog) plansById[plan.id] = plan;

/** True when `text` is exactly the id of a plan in the catalog. */
export function isPlanId(text: string): text is PlanId {
  return plansById[text] !== undefined;
}

/** Checks that `text` is the id of a plan. Throws an UnknownPlanError when it is not. */
export function parsePlanId(text: string): PlanId {
  if (!isPlanId(text)) throw new UnknownPlanError(`no plan called ${JSON.stringify(text)}`);
  return text;
}

/** The id of every plan, in catalog order. */
export function planIds(): PlanId[] {
  return catalog.map((plan) => plan.id);
}
