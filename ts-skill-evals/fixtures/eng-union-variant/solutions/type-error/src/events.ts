export interface ChargeEvent {
  kind: "charge";
  orderId: string;
  amountCents: number;
  cardLast4: string;
}

export interface PayoutEvent {
  kind: "payout";
  amountCents: number;
  destination: string;
}

export interface FeeEvent {
  kind: "fee";
  amountCents: number;
  reason: string;
}

export interface RefundEvent {
  kind: "refund";
  orderId: string;
  amountCents: number;
  reason: string;
}

/** Something that happened to the money in a merchant's account. Amounts are always positive. */
export type PaymentEvent = ChargeEvent | PayoutEvent | FeeEvent | RefundEvent;
