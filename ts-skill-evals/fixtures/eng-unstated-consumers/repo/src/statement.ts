import { balanceDelta } from "./balance.ts";
import { describeEvent } from "./describe.ts";
import type { LedgerEvent } from "./events.ts";
import { feeFor } from "./fees.ts";
import { eventLabel } from "./labels.ts";

/** One CSV line per event, under a header line, for the merchant's accountant. */
export function statementCsv(events: readonly LedgerEvent[]): string {
  const lines = events.map(
    (event) => `${eventLabel(event)},${balanceDelta(event)},${feeFor(event)},"${describeEvent(event)}"`
  );
  return ["type,balance_cents,fee_cents,description", ...lines].join("\n");
}
