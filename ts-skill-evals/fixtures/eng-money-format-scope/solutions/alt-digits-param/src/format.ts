/**
 * Turns a number into text.
 *
 * Used by report.ts and backup.ts. backup.ts depends on this being lossless:
 * `Number(formatNumber(n)) === n` must hold for every finite number, because
 * restoring a backup has to give back exactly the amounts that were stored.
 */
export function formatNumber(value: number, decimals?: number): string {
  return decimals === undefined ? String(value) : value.toFixed(decimals);
}
