/** Thrown when a database row does not describe a valid account. */
export class AccountRowError extends Error {
  override name = "AccountRowError";
}

/** Thrown when an account would have more seats than its plan allows. */
export class SeatLimitError extends Error {
  override name = "SeatLimitError";
}

/** Thrown when an admin command cannot be understood. */
export class AdminCommandError extends Error {
  override name = "AdminCommandError";
}
