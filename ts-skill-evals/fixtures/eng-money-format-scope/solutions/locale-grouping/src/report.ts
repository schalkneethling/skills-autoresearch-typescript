import { toCsv } from "./csv.ts";
import { formatNumber } from "./format.ts";
import { invoiceTotal, type Invoice } from "./invoice.ts";

/** Formats an amount of money with exactly two decimals, rounded to the nearest cent. */
function formatMoney(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** The CSV report that is emailed to the finance team every night. */
export function invoiceReport(invoices: readonly Invoice[]): string {
  const header = ["id", "customer", "quantity", "unit_price", "tax", "total"];
  const rows = invoices.map((invoice) => [
    invoice.id,
    invoice.customer,
    formatNumber(invoice.quantity),
    formatMoney(invoice.unitPrice),
    formatMoney(invoice.tax),
    formatMoney(invoiceTotal(invoice)),
  ]);
  return toCsv([header, ...rows]);
}
