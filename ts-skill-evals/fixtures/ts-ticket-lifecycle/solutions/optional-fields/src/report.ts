import type { AgentId } from "./ids.ts";
import type { Ticket } from "./ticket.ts";

/** The numbers on the support team's daily dashboard. */
export interface DailyReport {
  readonly open: number;
  readonly assigned: number;
  readonly closed: number;
  /** Assigned tickets per agent. Agents holding none are left out. */
  readonly workload: Map<AgentId, number>;
}

export function dailyReport(tickets: readonly Ticket[]): DailyReport {
  const workload = new Map<AgentId, number>();
  for (const ticket of tickets) {
    if (ticket.status === "assigned" && ticket.assignee) {
      workload.set(ticket.assignee, (workload.get(ticket.assignee) ?? 0) + 1);
    }
  }
  return {
    open: tickets.filter((ticket) => ticket.status === "open").length,
    assigned: tickets.filter((ticket) => ticket.status === "assigned").length,
    closed: tickets.filter((ticket) => ticket.status === "closed").length,
    workload,
  };
}
