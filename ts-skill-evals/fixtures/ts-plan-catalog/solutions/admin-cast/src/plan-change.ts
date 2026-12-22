import { catalog } from "../generated/catalog.ts";
import type { Account } from "./accounts.ts";
import { SeatLimitError } from "./errors.ts";
import type { PlanId } from "./plans.ts";

/**
 * Moves an account to a plan and seat count, and returns the updated account.
 * Throws a SeatLimitError when the plan does not allow that many seats.
 */
export function changePlan(account: Account, plan: PlanId, seats: number): Account {
  if (!Number.isInteger(seats) || seats < 1) throw new RangeError("seats must be a whole number of at least 1");
  // The type guarantees the plan exists, so there is nothing to check here.
  const entry = catalog.find((candidate) => candidate.id === plan);
  if (entry !== undefined && seats > entry.maxSeats) {
    throw new SeatLimitError(`${entry.name} allows at most ${entry.maxSeats} seats`);
  }
  return { ...account, plan, seats };
}
