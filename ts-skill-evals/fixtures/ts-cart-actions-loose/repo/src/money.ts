/** Formats an amount in cents for display, such as `formatCents(1250)` → `"$12.50"`. */
export function formatCents(cents: any): string {
  const sign = cents < 0 ? "-" : "";
  return sign + "$" + (Math.abs(cents) / 100).toFixed(2);
}
