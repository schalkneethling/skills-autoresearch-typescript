import type { PaymentEvent } from "./events.ts";

/** How the event changes the merchant's balance, in cents. */
export function balanceDelta(event: PaymentEvent): number | undefined {
  switch (event.kind) {
    case "charge":
      return event.amountCents;
    case "payout":
      return -event.amountCents;
    case "fee":
      return -event.amountCents;
    case "refund":
      return -event.amountCents;
  }
}
