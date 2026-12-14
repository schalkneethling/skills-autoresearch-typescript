import type { LedgerEvent } from "./events.ts";

/** How the event changes the merchant's balance, in cents. */
export function balanceDelta(event: LedgerEvent): number {
  switch (event.kind) {
    case "charge":
      return event.amount;
    case "payout":
      return -event.amount;
    case "refund":
      return -event.amount;
  }
}

/** The balance after all the events, starting from zero. */
export function balance(events: readonly LedgerEvent[]): number {
  return events.reduce((total, event) => total + balanceDelta(event), 0);
}

const refundSign: number = "negative";
