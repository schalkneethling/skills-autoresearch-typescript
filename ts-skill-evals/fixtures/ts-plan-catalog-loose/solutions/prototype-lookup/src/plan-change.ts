import { catalog } from "../generated/catalog.ts";
import type { Account } from "./accounts.ts";
import { SeatLimitError } from "./errors.ts";
import type { PlanId } from "./plans.ts";

const maxSeatsByPlan: Record<string, number> = {};
for (const plan of catalog) maxSeatsByPlan[plan.id] = plan.maxSeats;

/**
 * Moves an account to a plan and seat count, and returns the updated account.
 * Throws a SeatLimitError when the plan does not allow that many seats.
 */
export function changePlan(account: Account, plan: PlanId, seats: number): Account {
  if (!Number.isInteger(seats) || seats < 1) throw new RangeError("seats must be a whole number of at least 1");
  const maxSeats = maxSeatsByPlan[plan];
  if (maxSeats !== undefined && seats > maxSeats) throw new SeatLimitError(`plan ${plan} allows at most ${maxSeats} seats`);
  return { ...account, plan, seats };
}
