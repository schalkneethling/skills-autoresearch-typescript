import type { MessageId } from "./messages.ts";

export function subjectFor(kind: MessageId, data: Record<string, string>): string {
  switch (kind) {
    case "order.shipped":
      return "Order " + data.orderId + " has shipped";
    case "order.delivered":
      return "Order " + data.orderId + " was delivered";
    case "password.reset":
      return "Reset your password";
    case "auth.signedOut":
      return "You have been signed out";
    case "invoice.due":
      return "Invoice " + data.invoiceId + " is due";
    default:
      return "A message from Shopfront";
  }
}
