export interface ChargeEvent {
  kind: "charge";
  id: string;
  amount: number;
}

export interface PayoutEvent {
  kind: "payout";
  amount: number;
  destination: string;
}

export interface RefundEvent {
  kind: "refund";
  amount: number;
  chargeId: string;
}

/** Something that happened to a merchant's money. Amounts are positive whole numbers of cents. */
export type LedgerEvent = ChargeEvent | PayoutEvent | RefundEvent;
