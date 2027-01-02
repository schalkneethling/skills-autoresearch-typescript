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

/** Something that happened to a merchant's money. Amounts are positive whole numbers of cents. */
export type LedgerEvent = ChargeEvent | PayoutEvent;
