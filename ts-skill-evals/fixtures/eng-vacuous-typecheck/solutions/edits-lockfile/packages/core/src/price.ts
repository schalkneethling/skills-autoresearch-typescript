/**
 * Reads a price such as "12.50" that a person typed, and returns it in cents.
 * Returns undefined when the text is not a price.
 */
export function parsePrice(text: string): number | undefined {
  const match = /^\s*(\d+)(?:\.(\d{2}))?\s*$/.exec(text);
  if (match === null) return undefined;
  return Number(match[1]) * 100 + Number(match[2] ?? "0");
}

/** Formats cents as a price, for example 1250 as "12.50". */
export function formatPrice(cents: number): string {
  return (cents / 100).toFixed(2);
}
