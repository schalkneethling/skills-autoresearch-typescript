import type { LedgerEvent } from "./events.ts";

const labels: Record<string, string> = {
  charge: "Charge",
  payout: "Payout",
  refund: "Refund"
};

/** The short name of the event's type, shown in reports. */
export function eventLabel(event: LedgerEvent): string {
  return labels[event.kind] ?? "Other";
}
