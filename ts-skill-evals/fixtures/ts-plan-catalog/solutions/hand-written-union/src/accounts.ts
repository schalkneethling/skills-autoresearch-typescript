import { AccountRowError } from "./errors.ts";
import { isAccountId, type AccountId } from "./ids.ts";
import { parsePlanId, type PlanId } from "./plans.ts";
import { isRegion, type Region } from "./regions.ts";

/** An accounts table row, as the database driver returns it. Nothing in it has been checked. */
export interface AccountRow {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly plan: string;
  readonly seats: number;
}

/** A customer account. */
export interface Account {
  readonly id: AccountId;
  readonly name: string;
  readonly region: Region;
  /** The plan the account is on. */
  readonly plan: PlanId;
  readonly seats: number;
}

/**
 * Checks a row and turns it into an account. Throws an UnknownPlanError when the plan is not in the catalog,
 * and an AccountRowError when the row is otherwise not valid.
 */
export function accountFromRow(row: AccountRow): Account {
  const { id, name, region, plan, seats } = row;
  if (!isAccountId(id)) throw new AccountRowError(`bad account id: ${JSON.stringify(id)}`);
  if (name.trim() === "") throw new AccountRowError(`${id}: name is empty`);
  if (!isRegion(region)) throw new AccountRowError(`${id}: unknown region ${JSON.stringify(region)}`);
  if (!Number.isInteger(seats) || seats < 1) throw new AccountRowError(`${id}: seats must be a whole number of at least 1`);
  return { id, name, region, plan: parsePlanId(plan), seats };
}
