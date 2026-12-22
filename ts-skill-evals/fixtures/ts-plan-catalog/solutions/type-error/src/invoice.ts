import type { Account } from "./accounts.ts";
import type { AccountId } from "./ids.ts";
import { planFor } from "./plans.ts";
import { taxBasisPoints } from "./regions.ts";

/** One month's bill for an account. Amounts are whole cents. */
export interface Invoice {
  readonly accountId: AccountId;
  readonly planName: string;
  readonly seats: number;
  readonly subtotalCents: number;
  readonly taxCents: number;
  readonly totalCents: number;
}

/** The bill for one month of the account's current plan and seats. */
export function monthlyInvoice(account: Account): Invoice {
  const plan = planFor(account.plan);
  const subtotalCents = plan.centsPerSeat * account.seats;
  const taxCents = Math.round((subtotalCents * taxBasisPoints[account.region]) / 10_000);
  return {
    accountId: account.id,
    planName: plan.title ?? plan.name,
    seats: account.seats,
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
  };
}
