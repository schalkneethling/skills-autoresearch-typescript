import { TicketFileError } from "./errors.ts";
import { agentId, ticketId, type AgentId, type TicketId } from "./ids.ts";
import type { Ticket } from "./ticket.ts";

/** Turns tickets into the text saved on disk. Dates are written as ISO 8601 strings. */
export function serializeTickets(tickets: Ticket[]): string {
  return JSON.stringify(
    tickets.map((ticket) =>
      ticket.status === "closed"
        ? { ...ticket, openedAt: ticket.openedAt.toISOString(), closedAt: ticket.closedAt.toISOString() }
        : ticket.status === "open"
          ? { ...ticket, openedAt: ticket.openedAt.toISOString(), assignee: null }
          : { ...ticket, openedAt: ticket.openedAt.toISOString() }
    ),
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

function readDate(value: unknown, name: string, where: string): Date {
  const date = typeof value === "string" ? new Date(value) : new Date(Number.NaN);
  if (isNaN(date.getTime())) throw new TicketFileError(`${where}: ${name} must be a date`);
  return date;
}

function readAgentId(value: unknown, where: string): AgentId {
  if (typeof value !== "string") throw new TicketFileError(`${where}: assignee must be an agent id`);
  try {
    return agentId(value);
  } catch {
    throw new TicketFileError(`${where}: assignee must be an agent id`);
  }
}

function readTicketId(value: unknown, name: string, where: string): TicketId {
  if (typeof value !== "string") throw new TicketFileError(`${where}: ${name} must be a ticket id`);
  try {
    return ticketId(value);
  } catch {
    throw new TicketFileError(`${where}: ${name} must be a ticket id`);
  }
}

function parseTicket(item: any, where: string): Ticket {
  if (typeof item !== "object" || item === null) throw new TicketFileError(`${where} must be an object`);
  const id = readTicketId(item.id, "id", where);
  if (typeof item.subject !== "string" || item.subject === "") throw new TicketFileError(`${where}: subject is required`);
  const subject: string = item.subject;
  const openedAt = readDate(item.openedAt, "openedAt", where);
  const status: unknown = item.status;
  switch (status) {
    case "open":
      // Every saved record carries an assignee column; an open ticket stores null there.
      if (item.assignee !== null) throw new TicketFileError(`${where}: an open ticket must have a null assignee`);
      return { id, subject, openedAt, status };
    case "assigned":
      return { id, subject, openedAt, status, assignee: readAgentId(item.assignee, where) };
    case "closed": {
      const closed = { id, subject, openedAt, status, assignee: readAgentId(item.assignee, where), closedAt: readDate(item.closedAt, "closedAt", where) } as const;
      const resolution: unknown = item.resolution;
      if (resolution === "duplicate") return { ...closed, resolution, duplicateOf: readTicketId(item.duplicateOf, "duplicateOf", where) };
      if (resolution === "fixed" || resolution === "wont-fix") return { ...closed, resolution };
      throw new TicketFileError(`${where}: unknown resolution ${JSON.stringify(resolution)}`);
    }
    default:
      throw new TicketFileError(`${where}: unknown status ${JSON.stringify(status)}`);
  }
}
