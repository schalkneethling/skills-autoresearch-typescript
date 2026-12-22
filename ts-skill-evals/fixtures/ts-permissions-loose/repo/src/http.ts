/** What a handler hands back to the host process. */
export interface Response {
  readonly status: number;
  readonly body: string;
}

export function text(status: number, body: string): Response {
  return { status, body };
}

export function json(status: number, value: any): Response {
  return { status, body: JSON.stringify(value) };
}

export const NOT_FOUND: Response = { status: 404, body: "Not Found" };
export const FORBIDDEN: Response = { status: 403, body: "Forbidden" };
