import type { Mailer } from "./mailer.ts";
import { MESSAGES } from "./messages.ts";
import { render } from "./render.ts";
import { subjectFor } from "./subjects.ts";
import { fill } from "./template.ts";

export function sendShippedNotice(mailer: Mailer, order: any) {
  mailer.send({
    to: order.customer.email,
    subject: subjectFor("order.shipped", { orderId: order.id }),
    body: render("order.shipped", { name: order.customer.name, orderId: order.id, date: order.estimatedDelivery }),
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
