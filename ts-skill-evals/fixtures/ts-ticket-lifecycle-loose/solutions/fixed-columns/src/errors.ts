/** Thrown when saved ticket text does not describe valid tickets. */
export class TicketFileError extends Error {
  override name = "TicketFileError";
}

/** Thrown when a ticket cannot make the requested change from its current status. */
export class TicketStateError extends Error {
  override name = "TicketStateError";
}
