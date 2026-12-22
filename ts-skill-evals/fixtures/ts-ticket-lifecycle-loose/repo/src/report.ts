import type { Ticket } from "./ticket.ts";

/** The numbers on the support team's daily dashboard. */
export interface DailyReport {
  open: number;
}

export function dailyReport(tickets: Ticket[]): DailyReport {
  const counts: Record<string, number> = {};
  for (const ticket of tickets) {
    counts[ticket.status] = (counts[ticket.status] || 0) + 1;
  }
  return { open: counts["open"] || 0 };
}
