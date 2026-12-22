import type { AgentId } from "./ids.ts";
import type { Ticket } from "./ticket.ts";

/** The numbers on the support team's daily dashboard. */
export interface DailyReport {
  readonly open: number;
  readonly assigned: number;
  readonly closed: number;
  /** Assigned tickets per agent. Agents holding none are left out. */
  readonly workload: ReadonlyMap<AgentId, number>;
}

export function dailyReport(tickets: readonly Ticket[]): DailyReport {
  let open = 0;
  let assigned = 0;
  let closed = 0;
  const workload = new Map<AgentId, number>();
  for (const ticket of tickets) {
    if (ticket.status === "open") {
      open += 1;
    } else if (ticket.status === "assigned") {
      assigned += 1;
      workload.set(ticket.assignee, (workload.get(ticket.assignee) ?? 0) + 1);
    } else {
      closed += 1;
    }
  }
  return { open, assigned, closed, workload };
}
