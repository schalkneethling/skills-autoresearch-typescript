import { formatNumber } from "./format.ts";
import type { Invoice } from "./invoice.ts";

/**
 * Backups are tab-separated text, one invoice per line. Restoring a backup
 * must give back exactly the invoices that were backed up, so the numbers are
 * written with formatNumber, which is lossless.
 */
export function serializeBackup(invoices: readonly Invoice[]): string {
  return invoices
    .map((invoice) =>
      [
        invoice.id,
        invoice.customer,
        formatNumber(invoice.quantity),
        formatNumber(invoice.unitPrice),
        formatNumber(invoice.tax),
      ].join("\t"),
    )
    .join("\n");
}

export function parseBackup(text: string): Invoice[] {
  if (text === "") return [];
  return text.split("\n").map((line) => {
    const [id = "", customer = "", quantity = "", unitPrice = "", tax = ""] = line.split("\t");
    return { id, customer, quantity: Number(quantity), unitPrice: Number(unitPrice), tax: Number(tax) };
  });
}
