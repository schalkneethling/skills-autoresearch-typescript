import { TicketStateError } from "./errors.ts";
import type { AgentId, TicketId } from "./ids.ts";

export type TicketStatus = "open" | "assigned" | "closed";
export type Resolution = "fixed" | "wont-fix" | "duplicate";

/** A customer's support request. */
export interface Ticket {
  readonly id: TicketId;
  readonly subject: string;
  readonly openedAt: Date;
  readonly status: TicketStatus;
  /** Set once the ticket is assigned. */
  readonly assignee?: AgentId;
  /** Set once the ticket is closed. */
  readonly closedAt?: Date;
  /** Set once the ticket is closed. */
  readonly resolution?: Resolution;
  /** Set when the ticket was closed as a duplicate. */
  readonly duplicateOf?: TicketId;
}

export interface Outcome {
  readonly resolution: Resolution;
  readonly duplicateOf?: TicketId;
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: TicketId, subject: string, at: Date): Ticket {
  if (subject.trim() === "") throw new RangeError("a ticket needs a subject");
  return { id, subject: subject.trim(), openedAt: at, status: "open" };
}

/** Gives an open or assigned ticket to an agent. Throws a TicketStateError for a closed ticket. */
export function assign(ticket: Ticket, agent: AgentId): Ticket {
  if (ticket.status === "closed") throw new TicketStateError(`${ticket.id} is closed`);
  return { id: ticket.id, subject: ticket.subject, openedAt: ticket.openedAt, status: "assigned", assignee: agent };
}

/** Closes an assigned ticket. Throws a TicketStateError for an open or closed ticket. */
export function close(ticket: Ticket, outcome: Outcome, at: Date): Ticket {
  if (ticket.status !== "assigned") throw new TicketStateError(`${ticket.id} is ${ticket.status}, not assigned`);
  if (outcome.resolution === "duplicate" && outcome.duplicateOf === undefined) {
    throw new TypeError("a duplicate must name the ticket it duplicates");
  }
  const closed: Ticket = {
    id: ticket.id,
    subject: ticket.subject,
    openedAt: ticket.openedAt,
    status: "closed",
    assignee: ticket.assignee!,
    closedAt: at,
    resolution: outcome.resolution,
  };
  return outcome.resolution === "duplicate" ? { ...closed, duplicateOf: outcome.duplicateOf! } : closed;
}
