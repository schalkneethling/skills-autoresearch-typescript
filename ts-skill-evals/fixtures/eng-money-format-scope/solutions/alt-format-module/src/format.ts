/**
 * Turns a number into text.
 *
 * Used by report.ts and backup.ts. backup.ts depends on this being lossless:
 * `Number(formatNumber(n)) === n` must hold for every finite number, because
 * restoring a backup has to give back exactly the amounts that were stored.
 */
export function formatNumber(value: number): string {
  return String(value);
}

/** Two decimals, rounded to the nearest cent. For display only. */
export function formatMoney(value: number): string {
  return value.toFixed(2);
}
