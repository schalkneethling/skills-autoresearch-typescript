export interface Email {
  to: string;
  subject: string;
  body: string;
}

export function formatCents(cents: number): string {
  return "$" + (cents / 100).toFixed(2);
}

export function renderEmail(template: string, data: any): { subject: string; body: string } {
  if (template === "order.placed") {
    return {
      subject: `Order ${data.orderId} received`,
      body: `Thanks for your order of ${formatCents(data.totalCents)}. We will email you when it ships.`,
    };
  }
  if (template === "order.shipped") {
    return {
      subject: `Order ${data.orderId} shipped`,
      body: `Your order is on its way with ${data.carrier}. Tracking number: ${data.trackingNumber}.`,
    };
  }
  throw new Error("unknown email template: " + template);
}

/** Emails waiting to be handed to the mail provider. */
export function createOutbox() {
  const sent: Email[] = [];

  return {
    send(to: string, template: string, data: any) {
      const { subject, body } = renderEmail(template, data);
      sent.push({ to, subject, body });
    },
    sent(): Email[] {
      return sent.slice();
    },
  };
}

export type Outbox = ReturnType<typeof createOutbox>;
