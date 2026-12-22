import type { CarrierEvent, FailureReason } from "./carrier.ts";

/** How we explain each failure reason to a customer. */
export const FAILURE_TEXT: Record<FailureReason, string> = {
  no_access: "the driver could not get to your door",
  recipient_absent: "nobody was in to receive it",
  address_unknown: "the carrier could not find your address",
};

/** The text we send when an order leaves the warehouse. */
export function shippedMessage(order: any): string {
  return "Your order " + order.id + " has shipped. Its tracking number is " + order.tracking + ".";
}

/** The text we send a customer about a tracking update. */
export function customerMessage(event: CarrierEvent): string {
  const parcel: number = event.tracking;
  switch (event.type) {
    case "parcel.in_transit":
      return `Your parcel ${parcel} is on its way. It was last scanned in ${event.location}.`;
    case "parcel.delivered":
      return event.signedBy === null
        ? `Your parcel ${parcel} was delivered.`
        : `Your parcel ${parcel} was delivered and signed for by ${event.signedBy}.`;
    case "parcel.delivery_failed":
      return `We could not deliver your parcel ${parcel}: ${FAILURE_TEXT[event.reason]}.`;
  }
}
