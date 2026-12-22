import type { Ticket } from "./ticket.ts";

/** The numbers on the support team's daily dashboard. */
export interface DailyReport {
  open: number;
  assigned: number;
  closed: number;
  /** Assigned tickets per agent. Agents holding none are left out. */
  workload: Map<string, any>;
}

export function dailyReport(tickets: Ticket[]): DailyReport {
  const counts: Record<string, number> = {};
  const workload = new Map<string, any>();
  for (const ticket of tickets) {
    counts[ticket.status] = (counts[ticket.status] || 0) + 1;
    if (ticket.status === "assigned") workload.set(ticket.assignee, (workload.get(ticket.assignee) ?? 0) + 1);
  }
  return { open: counts["open"] || 0, assigned: counts["assigned"] || 0, closed: counts["closed"] || 0, workload };
}
