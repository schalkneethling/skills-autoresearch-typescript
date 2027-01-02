/** The HTTP methods this service answers. */
export type Method = "GET" | "POST";

/** What the server hands to the application for each request. */
export interface IncomingRequest {
  readonly method: Method;
  /** The path, optionally followed by `?` and a query string, such as `/users/1?expand=posts`. */
  readonly url: string;
}

/** What the application hands back to the server. */
export interface Response {
  readonly status: number;
  readonly body: string;
}

export function text(status: number, body: string): Response {
  return { status, body };
}

export function json(status: number, value: unknown): Response {
  return { status, body: JSON.stringify(value) };
}

export const NOT_FOUND: Response = { status: 404, body: "Not Found" };
