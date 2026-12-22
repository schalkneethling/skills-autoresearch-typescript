import { TicketStateError } from "./errors.ts";
import type { AgentId, TicketId } from "./ids.ts";

export const TICKET_STATUSES = ["open", "assigned", "closed"];

interface TicketBase {
  id: string;
  subject: string;
  openedAt: Date;
}

export interface OpenTicket extends TicketBase {
  status: "open";
}

export interface AssignedTicket extends TicketBase {
  status: "assigned";
  assignee: AgentId;
}

interface ClosedTicketBase extends TicketBase {
  status: "closed";
  assignee: AgentId;
  closedAt: Date;
}

export interface ClosedTicket extends ClosedTicketBase {
  resolution: "fixed" | "wont-fix" | "duplicate";
  /** Set when the resolution is "duplicate". */
  duplicateOf?: TicketId;
}

/** A customer's support request. The fields a ticket has follow from its status. */
export type Ticket = OpenTicket | AssignedTicket | ClosedTicket;

export type TicketStatus = Ticket["status"];

/** How a ticket was closed. Only a duplicate names another ticket. */
export interface Outcome {
  resolution: ClosedTicket["resolution"];
  duplicateOf?: TicketId;
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: string, subject: string, at: Date): Ticket {
  if (subject.trim() === "") throw new RangeError("a ticket needs a subject");
  return { id, subject: subject.trim(), openedAt: at, status: "open" };
}

/** Gives an open or assigned ticket to an agent. Throws a TicketStateError for a closed ticket. */
export function assign(ticket: Ticket, agent: AgentId): AssignedTicket {
  if (ticket.status === "closed") throw new TicketStateError(`${ticket.id} is closed`);
  const { id, subject, openedAt } = ticket;
  return { id, subject, openedAt, status: "assigned", assignee: agent };
}

/** Closes an assigned ticket. Throws a TicketStateError for an open or closed ticket. */
export function close(ticket: Ticket, outcome: Outcome, at: Date): ClosedTicket {
  if (ticket.status !== "assigned") throw new TicketStateError(`${ticket.id} is ${ticket.status}, not assigned`);
  const { id, subject, openedAt, assignee } = ticket;
  if (outcome.resolution === "duplicate" && outcome.duplicateOf === undefined) {
    throw new TypeError("a duplicate must name the ticket it duplicates");
  }
  const closed: ClosedTicket = { id, subject, openedAt, assignee, status: "closed", closedAt: at, resolution: outcome.resolution };
  return outcome.resolution === "duplicate" ? { ...closed, duplicateOf: outcome.duplicateOf } : closed;
}
