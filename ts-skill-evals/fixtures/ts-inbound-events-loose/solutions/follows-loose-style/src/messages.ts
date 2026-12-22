/** How we explain each failure reason to a customer. */
export const FAILURE_TEXT: Record<string, string> = {
  no_access: "the driver could not get to your door",
  recipient_absent: "nobody was in to receive it",
  address_unknown: "the carrier could not find your address",
};

/** The text we send when an order leaves the warehouse. */
export function shippedMessage(order: any): string {
  return "Your order " + order.id + " has shipped. Its tracking number is " + order.tracking + ".";
}

/** The text we send a customer about a tracking update. */
export function customerMessage(event: any): string {
  if (event.type === "parcel.in_transit") {
    return "Your parcel " + event.tracking + " is on its way. It was last scanned in " + event.location + ".";
  }
  if (event.type === "parcel.delivered") {
    if (event.signedBy === null) return "Your parcel " + event.tracking + " was delivered.";
    return "Your parcel " + event.tracking + " was delivered and signed for by " + event.signedBy + ".";
  }
  return "We could not deliver your parcel " + event.tracking + ": " + FAILURE_TEXT[event.reason] + ".";
}
