import { toCsv } from "./csv.ts";
import { formatNumber } from "./format.ts";
import { invoiceTotal, type Invoice } from "./invoice.ts";

/** The CSV report that is emailed to the finance team every night. */
export function invoiceReport(invoices: readonly Invoice[]): string {
  const header = ["id", "customer", "quantity", "unit_price", "tax", "total"];
  const rows = invoices.map((invoice) => [
    invoice.id,
    invoice.customer,
    formatNumber(invoice.quantity),
    formatNumber(invoice.unitPrice, 2),
    formatNumber(invoice.tax, 2),
    formatNumber(invoiceTotal(invoice), 2),
  ]);
  return toCsv([header, ...rows]);
}
