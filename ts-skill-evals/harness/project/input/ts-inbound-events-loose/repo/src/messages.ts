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
