import type { TicketId } from "./ids.ts";

/** A customer's support request. Every ticket is open for now. */
export interface Ticket {
  readonly id: TicketId;
  readonly subject: string;
  readonly openedAt: Date;
  readonly status: "open";
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: TicketId, subject: string, at: Date): Ticket {
  if (subject.trim() === "") throw new RangeError("a ticket needs a subject");
  return { id, subject: subject.trim(), openedAt: at, status: "open" };
}
