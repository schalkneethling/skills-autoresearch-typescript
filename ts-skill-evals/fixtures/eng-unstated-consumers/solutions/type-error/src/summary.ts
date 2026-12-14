import type { LedgerEvent } from "./events.ts";

export interface Summary {
  charged: number;
  paidOut: number;
  refunded: number;
}

/** Totals, in cents, of the money that came in and went out. */
export function summarize(events: readonly LedgerEvent[]): Summary {
  const summary: Summary = { charged: 0, paidOut: 0, refunded: 0 };
  for (const event of events) {
    if (event.kind === "charge") {
      summary.charged += event.amount;
    } else if (event.kind === "payout") {
      summary.paidOut += event.amount;
    } else {
      summary.refunded += event.amount;
    }
  }
  return summary;
}
