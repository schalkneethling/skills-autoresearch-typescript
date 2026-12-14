import type { LedgerEvent } from "./events.ts";

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** The statement line for an event. */
export function describeEvent(event: LedgerEvent): string {
  switch (event.kind) {
    case "charge":
      return `Charged ${event.id}: ${formatCents(event.amount)}`;
    case "payout":
      return `Payout to ${event.destination}: ${formatCents(event.amount)}`;
    case "refund":
      return `Refund of charge ${event.chargeId}: ${formatCents(event.amount)}`;
  }
}
