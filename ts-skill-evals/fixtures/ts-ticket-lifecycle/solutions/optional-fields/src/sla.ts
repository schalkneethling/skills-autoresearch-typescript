import type { Ticket } from "./ticket.ts";

/**
 * How long a customer has been waiting on a ticket.
 * A running clock has no stop time. A stopped clock always has one.
 */
export type SlaClock =
  | { readonly state: "running"; readonly startedAt: Date }
  | { readonly state: "stopped"; readonly startedAt: Date; readonly stoppedAt: Date };

/** The SLA clock for a ticket. The clock starts when the ticket is opened and stops when it is closed. */
export function clockFor(ticket: Ticket): SlaClock {
  if (ticket.status === "closed" && ticket.closedAt) {
    return { state: "stopped", startedAt: ticket.openedAt, stoppedAt: ticket.closedAt };
  }
  return { state: "running", startedAt: ticket.openedAt };
}

/** Milliseconds on the clock at `now`. A stopped clock no longer moves. */
export function elapsedMs(clock: SlaClock, now: Date): number {
  const end = clock.state === "stopped" ? clock.stoppedAt : now;
  return end.getTime() - clock.startedAt.getTime();
}

/** True when the customer has waited longer than `limitMs`. */
export function isBreached(clock: SlaClock, now: Date, limitMs: number): boolean {
  return elapsedMs(clock, now) > limitMs;
}
