import { TicketStateError } from "./errors.ts";
import type { AgentId, TicketId } from "./ids.ts";

interface TicketBase {
  readonly id: TicketId;
  readonly subject: string;
  readonly openedAt: Date;
}

export interface OpenTicket extends TicketBase {
  readonly status: "open";
}

export interface AssignedTicket extends TicketBase {
  readonly status: "assigned";
  readonly assignee: AgentId;
}

interface ClosedTicketBase extends TicketBase {
  readonly status: "closed";
  readonly assignee: AgentId;
  readonly closedAt: Date;
}

export interface ResolvedTicket extends ClosedTicketBase {
  readonly resolution: "fixed" | "wont-fix";
}

export interface DuplicateTicket extends ClosedTicketBase {
  readonly resolution: "duplicate";
  readonly duplicateOf: TicketId;
}

export type ClosedTicket = ResolvedTicket | DuplicateTicket;

/** A customer's support request. The fields a ticket has follow from its status. */
export type Ticket = OpenTicket | AssignedTicket | ClosedTicket;

/** How a ticket was closed. Only a duplicate names another ticket. */
export interface Outcome {
  readonly resolution: ClosedTicket["resolution"];
  /** Required when the resolution is "duplicate". */
  readonly duplicateOf?: TicketId;
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: TicketId, subject: string, at: Date): Ticket {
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
  const base = { id, subject, openedAt, assignee, status: "closed", closedAt: at } as const;
  if (outcome.resolution !== "duplicate") return { ...base, resolution: outcome.resolution };
  if (outcome.duplicateOf === undefined) throw new TypeError("a duplicate must name the ticket it duplicates");
  return { ...base, resolution: "duplicate", duplicateOf: outcome.duplicateOf };
}
