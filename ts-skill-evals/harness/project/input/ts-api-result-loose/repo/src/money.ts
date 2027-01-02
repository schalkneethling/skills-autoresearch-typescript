/** Formats an amount in cents, such as `formatMoney(1999, "EUR")`, which returns `19.99 EUR`. */
export function formatMoney(cents: number, currency: string): string {
  return (cents / 100).toFixed(2) + " " + currency;
}
