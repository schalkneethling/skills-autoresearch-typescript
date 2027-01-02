/** What the host process hands back to the browser. */
export interface Response {
  readonly status: number;
  readonly body: string;
}

export function json(status: number, value: any): Response {
  return { status, body: JSON.stringify(value) };
}
