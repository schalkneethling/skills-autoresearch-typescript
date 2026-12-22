import type { Ticket } from "./ticket.ts";

/** One line describing a ticket for the agent console, such as `T-12 open: Printer on fire`. */
export function describeTicket(ticket: Ticket): string {
  switch (ticket.status) {
    case "open":
      return `${ticket.id} open: ${ticket.subject}`;
    default:
      return `${ticket.id}: ${ticket.subject}`;
  }
}
