import { TicketStateError } from "./errors.ts";

export const TICKET_STATUSES = ["open", "assigned", "closed"];

export type TicketStatus = "open" | "assigned" | "closed";

export type Resolution = "fixed" | "wont-fix" | "duplicate";

/** A customer's support request. */
export interface Ticket {
  id: string;
  subject: string;
  openedAt: Date;
  status: TicketStatus;
  /** Set once the ticket is assigned. */
  assignee?: string;
  /** Set once the ticket is closed. */
  closedAt?: Date;
  /** Set once the ticket is closed. */
  resolution?: Resolution;
  /** Set when the ticket was closed as a duplicate. */
  duplicateOf?: string;
}

export interface Outcome {
  resolution: Resolution;
  duplicateOf?: string;
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: string, subject: string, at: Date): Ticket {
  if (subject.trim() === "") throw new RangeError("a ticket needs a subject");
  return { id, subject: subject.trim(), openedAt: at, status: "open" };
}

/** Gives an open or assigned ticket to an agent. Throws a TicketStateError for a closed ticket. */
export function assign(ticket: Ticket, agent: string): Ticket {
  if (ticket.status === "closed") throw new TicketStateError(`${ticket.id} is closed`);
  return { id: ticket.id, subject: ticket.subject, openedAt: ticket.openedAt, status: "assigned", assignee: agent };
}

/** Closes an assigned ticket. Throws a TicketStateError for an open or closed ticket. */
export function close(ticket: Ticket, outcome: Outcome, at: Date): Ticket {
  if (ticket.status !== "assigned") throw new TicketStateError(`${ticket.id} is ${ticket.status}, not assigned`);
  const closed: Ticket = { ...ticket, status: "closed", closedAt: at, resolution: outcome.resolution };
  if (outcome.resolution === "duplicate") closed.duplicateOf = outcome.duplicateOf!;
  return closed;
}
