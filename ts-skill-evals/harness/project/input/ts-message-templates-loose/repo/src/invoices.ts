import type { Mailer } from "./mailer.ts";
import { MESSAGES } from "./messages.ts";
import { subjectFor } from "./subjects.ts";
import { fill } from "./template.ts";

export function sendInvoiceReminder(mailer: Mailer, invoice: any) {
  const data: any = { invoiceId: invoice.id, amount: invoice.amount, dueDate: invoice.dueDate };
  mailer.send({
    to: invoice.billingEmail,
    subject: subjectFor("invoice.due", data),
    body: fill(MESSAGES["invoice.due"], data),
  });
}
