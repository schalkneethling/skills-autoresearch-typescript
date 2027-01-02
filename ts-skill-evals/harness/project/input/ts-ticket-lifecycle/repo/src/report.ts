import type { Ticket } from "./ticket.ts";

/** The numbers on the support team's daily dashboard. */
export interface DailyReport {
  readonly open: number;
}

export function dailyReport(tickets: readonly Ticket[]): DailyReport {
  return { open: tickets.filter((ticket) => ticket.status === "open").length };
}
