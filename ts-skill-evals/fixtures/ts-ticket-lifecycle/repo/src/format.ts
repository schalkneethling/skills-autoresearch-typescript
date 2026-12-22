import type { Ticket } from "./ticket.ts";

/** One line describing a ticket for the agent console, such as `T-12 open: Printer on fire`. */
export function describeTicket(ticket: Ticket): string {
  return `${ticket.id} ${ticket.status}: ${ticket.subject}`;
}
