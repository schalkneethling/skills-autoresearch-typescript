import { groupBy, pluck, sortBy } from "./collections.ts";

/** Total seats per plan. */
export function seatsByPlan(rows: Record<string, unknown>[]): Record<string, number> {
  const groups = groupBy(rows, "plan");
  const summary: Record<string, number> = {};
  for (const plan of Object.keys(groups)) {
    summary[plan] = groups[plan]!.reduce((total: number, row: any) => total + (row["seats"] as number), 0);
  }
  return summary;
}

/** One `Name <email>` line per active customer, sorted by name. */
export function mailingList(rows: Record<string, unknown>[]): string {
  return sortBy(rows, "name")
    .filter((row) => row["active"] as boolean)
    .map((row) => `${row["name"] as string} <${row["email"] as string}>`)
    .join("\n");
}

/** The countries customers are in, sorted, each once. */
export function countries(rows: any[]): string[] {
  const all = pluck(rows, "address").map((address: any) => address.country as string);
  return [...new Set(all)].sort();
}
