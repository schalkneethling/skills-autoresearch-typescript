/** Formats an amount in cents with the currency's symbol, such as `€19.99`. */
export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
