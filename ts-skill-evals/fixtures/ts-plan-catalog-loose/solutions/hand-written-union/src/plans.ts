import { catalog } from "../generated/catalog.ts";
import { UnknownPlanError } from "./errors.ts";

/** The id of a plan in the catalog. */
export type PlanId = "free" | "team" | "business";

/** True when `text` is exactly the id of a plan in the catalog. */
export function isPlanId(text: string): text is PlanId {
  return catalog.some((plan) => plan.id === text);
}

/** Checks that `text` is the id of a plan. Throws an UnknownPlanError when it is not. */
export function parsePlanId(text: string): PlanId {
  if (!isPlanId(text)) throw new UnknownPlanError(`no plan called ${JSON.stringify(text)}`);
  return text;
}

/** The id of every plan, in catalog order. */
export function planIds(): PlanId[] {
  return catalog.map((plan) => plan.id) as PlanId[];
}
