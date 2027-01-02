const lines: any[] = [];

/** Appends a line to the in-memory event log that the support dashboard reads. */
export function logEvent(name: string, data: Record<string, unknown>): void {
  lines.push({ name, ...data });
}

export function readLog(): any[] {
  return lines;
}
