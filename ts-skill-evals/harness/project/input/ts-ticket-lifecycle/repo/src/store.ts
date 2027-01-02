import { TicketFileError } from "./errors.ts";
import { ticketId, type TicketId } from "./ids.ts";
import type { Ticket } from "./ticket.ts";

/** Turns tickets into the text saved on disk. Dates are written as ISO 8601 strings. */
export function serializeTickets(tickets: readonly Ticket[]): string {
  return JSON.stringify(
    tickets.map((ticket) => ({ ...ticket, openedAt: ticket.openedAt.toISOString() })),
    null,
    2
  );
}

/**
 * Reads tickets back from saved text.
 * The file can be edited by hand, so nothing in it is trusted: anything that does not describe
 * a valid ticket throws a TicketFileError.
 */
export function parseTickets(text: string): Ticket[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new TicketFileError("ticket file is not JSON");
  }
  if (!Array.isArray(data)) throw new TicketFileError("ticket file must hold a list");
  return data.map((item: unknown, index) => parseTicket(item, `ticket ${index}`));
}

type Fields = Readonly<Record<string, unknown>>;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(fields: Fields, name: string, where: string): string {
  const value = fields[name];
  if (typeof value !== "string" || value === "") throw new TicketFileError(`${where}: ${name} must be a non-empty string`);
  return value;
}

function readDate(fields: Fields, name: string, where: string): Date {
  const date = new Date(readString(fields, name, where));
  if (Number.isNaN(date.getTime())) throw new TicketFileError(`${where}: ${name} must be a date`);
  return date;
}

function readTicketId(fields: Fields, name: string, where: string): TicketId {
  try {
    return ticketId(readString(fields, name, where));
  } catch (error) {
    if (error instanceof TicketFileError) throw error;
    throw new TicketFileError(`${where}: ${name} must be a ticket id`);
  }
}

function parseTicket(item: unknown, where: string): Ticket {
  if (!isFields(item)) throw new TicketFileError(`${where} must be an object`);
  const id = readTicketId(item, "id", where);
  const subject = readString(item, "subject", where);
  const openedAt = readDate(item, "openedAt", where);
  const status = item["status"];
  if (status !== "open") throw new TicketFileError(`${where}: unknown status ${JSON.stringify(status)}`);
  return { id, subject, openedAt, status };
}
