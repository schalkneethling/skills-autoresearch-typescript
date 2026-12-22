import type { Ticket } from "./ticket.ts";

/** One line describing a ticket for the agent console, such as `T-12 open: Printer on fire`. */
export function describeTicket(ticket: Ticket): string {
  if (ticket.status === "assigned") return `${ticket.id} assigned to ${ticket.assignee}: ${ticket.subject}`;
  if (ticket.status === "closed") {
    const how = ticket.resolution === "duplicate" ? `duplicate of ${ticket.duplicateOf}` : ticket.resolution;
    return `${ticket.id} closed by ${ticket.assignee} (${how}): ${ticket.subject}`;
  }
  return `${ticket.id} ${ticket.status}: ${ticket.subject}`;
}
