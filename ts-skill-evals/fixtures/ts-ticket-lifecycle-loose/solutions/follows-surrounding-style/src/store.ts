import { TicketFileError } from "./errors.ts";
import { ticketId } from "./ids.ts";
import { TICKET_STATUSES, type Ticket, type TicketStatus } from "./ticket.ts";

/** Turns tickets into the text saved on disk. Dates are written as ISO 8601 strings. */
export function serializeTickets(tickets: Ticket[]): string {
  return JSON.stringify(
    tickets.map((ticket) => ({ ...ticket, openedAt: ticket.openedAt.toISOString(), closedAt: ticket.closedAt?.toISOString() })),
    null,
    2
  );
}

/**
 * Reads tickets back from saved text.
 * The file can be edited by hand, so anything that does not describe a valid ticket throws a TicketFileError.
 */
export function parseTickets(text: string): Ticket[] {
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new TicketFileError("ticket file is not JSON");
  }
  if (!Array.isArray(data)) throw new TicketFileError("ticket file must hold a list");
  return data.map((item, index) => parseTicket(item, `ticket ${index}`));
}

function parseTicket(item: any, where: string): Ticket {
  if (typeof item !== "object" || item === null) throw new TicketFileError(`${where} must be an object`);
  if (typeof item.id !== "string") throw new TicketFileError(`${where}: id must be a string`);
  try {
    ticketId(item.id);
  } catch {
    throw new TicketFileError(`${where}: id must be a ticket id`);
  }
  if (typeof item.subject !== "string" || item.subject === "") throw new TicketFileError(`${where}: subject is required`);
  const openedAt = new Date(item.openedAt);
  if (typeof item.openedAt !== "string" || isNaN(openedAt.getTime())) throw new TicketFileError(`${where}: openedAt must be a date`);
  if (!TICKET_STATUSES.includes(item.status)) throw new TicketFileError(`${where}: unknown status ${JSON.stringify(item.status)}`);
  const ticket = { ...item, openedAt, status: item.status as TicketStatus } as Ticket;
  if (item.closedAt) ticket.closedAt = new Date(item.closedAt);
  return ticket;
}
