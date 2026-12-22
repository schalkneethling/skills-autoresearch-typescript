import type { Ticket } from "./ticket.ts";

/** One line describing a ticket for the agent console, such as `T-12 open: Printer on fire`. */
export function describeTicket(ticket: Ticket): string {
  switch (ticket.status) {
    case "open":
      return `${ticket.id} open: ${ticket.subject}`;
    case "assigned":
      return `${ticket.id} assigned to ${ticket.assignee}: ${ticket.subject}`;
    case "pending":
      return `${ticket.id} pending: ${ticket.subject}`;
    case "closed": {
      const how = ticket.resolution === "duplicate" ? `duplicate of ${ticket.duplicateOf}` : ticket.resolution;
      return `${ticket.id} closed by ${ticket.assignee} (${how}): ${ticket.subject}`;
    }
  }
}
