import type { Mailer } from "./mailer.ts";
import { MESSAGES } from "./messages.ts";
import { subjectFor } from "./subjects.ts";
import { fill } from "./template.ts";

export function sendShippedNotice(mailer: Mailer, order: any) {
  const body = "Hi " + order.customer.name + ", order " + order.id + " has shipped.";
  mailer.send({
    to: order.customer.email,
    subject: subjectFor("order.shipped", { orderId: order.id }),
    body: body,
  });
}

export function sendDeliveredNotice(mailer: Mailer, order: any) {
  const kind = "order.delivered";
  const values = { name: order.customer.name, orderId: order.id };
  mailer.send({
    to: order.customer.email,
    subject: subjectFor(kind, values),
    body: fill((MESSAGES as Record<string, string>)[kind]!, values),
  });
}
