export const TICKET_STATUSES = ["open"];

export type TicketStatus = "open";

/** A customer's support request. */
export interface Ticket {
  id: string;
  subject: string;
  openedAt: Date;
  status: TicketStatus;
}

/** Opens a new ticket. Throws a RangeError when the subject is blank. */
export function openTicket(id: string, subject: string, at: Date): Ticket {
  if (subject.trim() === "") throw new RangeError("a ticket needs a subject");
  return { id, subject: subject.trim(), openedAt: at, status: "open" };
}
