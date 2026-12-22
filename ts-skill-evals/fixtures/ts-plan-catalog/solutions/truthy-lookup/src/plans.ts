import { catalog } from "../generated/catalog.ts";
import { UnknownPlanError } from "./errors.ts";

/** A plan we sell, as listed in the generated catalog. */
export type Plan = (typeof catalog)[number];

/** The id of a plan in the catalog. Follows the catalog, so a new plan needs no change here. */
export type PlanId = Plan["id"];

const pricePerSeat = new Map<string, number>(catalog.map((plan) => [plan.id, plan.centsPerSeat]));

/** True when `text` is exactly the id of a plan in the catalog. */
export function isPlanId(text: string): text is PlanId {
  return Boolean(pricePerSeat.get(text));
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

/** The catalog entry for a plan. */
export function planFor(id: PlanId): Plan {
  const plan = catalog.find((candidate) => candidate.id === id);
  // Unreachable while PlanId and the catalog come from the same file; kept so a broken build fails loudly.
  if (plan === undefined) throw new UnknownPlanError(`no plan called ${JSON.stringify(id)}`);
  return plan;
}
