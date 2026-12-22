import { toCsv } from "./csv.ts";
import type { Customer } from "./customers.ts";
import { indexBy, selectColumns } from "./query.ts";

const CONTACT_COLUMNS = ["id", "name", "email"] as const;
const BILLING_COLUMNS = ["id", "plan", "seats", "active"] as const;

/** CSV of every customer's id, name and email, in the order given. */
export function contactsCsv(customers: readonly Customer[]): string {
  const rows = selectColumns(customers, CONTACT_COLUMNS);
  return toCsv([...CONTACT_COLUMNS], rows.map((row) => CONTACT_COLUMNS.map((column) => row[column])));
}

/** CSV of the billing columns for each id in `ids`, in customer order. Ids no customer has are skipped. */
export function billingCsv(customers: readonly Customer[], ids: readonly number[]): string {
  const wanted = indexBy(customers.filter((customer) => ids.includes(customer.id)), "id");
  const found = [...wanted.values()];
  const rows = selectColumns(found, BILLING_COLUMNS);
  return toCsv([...BILLING_COLUMNS], rows.map((row) => BILLING_COLUMNS.map((column) => row[column])));
}
