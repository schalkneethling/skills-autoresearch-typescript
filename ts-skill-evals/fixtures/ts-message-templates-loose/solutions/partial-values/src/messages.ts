/** The text of every transactional message, keyed by message id. `{name}` marks a placeholder. */
export const MESSAGES = {
  "order.shipped": "Hi {name}, your order {orderId} is on its way and should arrive by {date}.",
  "order.delivered": "Hi {name}, order {orderId} was delivered.",
  "password.reset": "Hi {name}, use code {code} to reset your password. It expires in {minutes} minutes.",
  "invoice.due": "Invoice {invoiceId} for {amount} is due on {dueDate}. Please pay {amount} before then.",
  "auth.signedOut": "You have been signed out on all devices.",
} as const;

export type MessageId = keyof typeof MESSAGES;
