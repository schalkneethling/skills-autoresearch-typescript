import type { LedgerEvent } from "./events.ts";

/** What the processor keeps for handling the event, in cents. */
export function feeFor(event: LedgerEvent): number {
  switch (event.kind) {
    case "charge":
      return Math.round(event.amount * 0.029) + 30;
    case "payout":
      return 0;
    default:
      throw new Error("unsupported event");
  }
}
