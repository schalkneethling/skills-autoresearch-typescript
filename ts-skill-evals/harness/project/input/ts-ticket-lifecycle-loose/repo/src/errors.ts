/** Thrown when saved ticket text does not describe valid tickets. */
export class TicketFileError extends Error {
  override name = "TicketFileError";
}
