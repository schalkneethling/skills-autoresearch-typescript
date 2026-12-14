import type { PaymentEvent } from "./events.ts";

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** One line for the account statement, for example `Charged $12.50 to card ending 4242`. */
export function describeEvent(event: PaymentEvent): string {
  switch (event.kind) {
    case "charge":
      return `Charged ${formatCents(event.amountCents)} to card ending ${event.cardLast4}`;
    case "payout":
      return `Paid out ${formatCents(event.amountCents)} to ${event.destination}`;
    case "fee":
      return `Fee of ${formatCents(event.amountCents)} (${event.reason})`;
    case "refund":
      return `Refunded ${formatCents(event.amountCents)} for order ${event.orderId}: ${event.reason}`;
    default:
      return "Unrecognised payment event";
  }
}
