import type { PaymentEvent } from "./events.ts";

interface FeeRate {
  basisPoints: number;
  flatCents: number;
}

const feeRates: Record<PaymentEvent["kind"], FeeRate> = {
  charge: { basisPoints: 290, flatCents: 30 },
  payout: { basisPoints: 25, flatCents: 0 },
  fee: { basisPoints: 0, flatCents: 0 },
  refund: { basisPoints: 0, flatCents: 25 }
};

/** What the processor keeps for handling the event, in cents, rounded to the nearest cent. */
export function processingFee(event: PaymentEvent): number {
  const rate = feeRates[event.kind];
  return Math.round((event.amountCents * rate.basisPoints) / 10_000) + rate.flatCents;
}
