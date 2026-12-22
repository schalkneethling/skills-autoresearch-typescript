import { UnknownPlanError } from "./errors.ts";

/** The plans we sell. */
export const plans = ["free", "team", "business"];

export type PlanId = "free" | "team" | "business";

/** True when `text` names a plan we sell. */
export function isPlanId(text: string): boolean {
  return plans.includes(text);
}

/** Checks that `text` is the id of a plan. Throws an UnknownPlanError when it is not. */
export function parsePlanId(text: string): PlanId {
  if (!isPlanId(text)) throw new UnknownPlanError(`no plan called ${JSON.stringify(text)}`);
  return text as PlanId;
}

/** The id of every plan, in catalog order. */
export function planIds(): PlanId[] {
  return plans as PlanId[];
}
