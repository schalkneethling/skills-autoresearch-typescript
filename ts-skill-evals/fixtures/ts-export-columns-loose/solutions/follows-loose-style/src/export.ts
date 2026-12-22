import { toCsv } from "./csv.ts";
import { indexBy, selectColumns } from "./query.ts";

const CONTACT_COLUMNS = ["id", "name", "email"];
const BILLING_COLUMNS = ["id", "plan", "seats", "active"];

export function contactsCsv(customers: Record<string, unknown>[]): string {
  const rows = selectColumns(customers, CONTACT_COLUMNS);
  return toCsv(CONTACT_COLUMNS, rows.map((row) => CONTACT_COLUMNS.map((column) => row[column])));
}

export function billingCsv(customers: Record<string, unknown>[], ids: number[]): string {
  const byId = indexBy(customers, "id");
  const found: Record<string, unknown>[] = [];
  for (const id of ids) {
    const customer = byId.get(id);
    if (customer) found.push(customer);
  }
  const rows = selectColumns(found, BILLING_COLUMNS);
  return toCsv(BILLING_COLUMNS, rows.map((row) => BILLING_COLUMNS.map((column) => row[column])));
}
