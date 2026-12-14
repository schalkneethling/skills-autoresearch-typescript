import { parsePrice } from "../../core/src/index.ts";

/**
 * Takes a typed amount such as "5.00" off a total in cents, never going below zero.
 * Throws when the discount cannot be read.
 */
export function applyDiscount(totalCents: number, discount: string): number {
  const off = parsePrice(discount);
  if (off === undefined) {
    throw new Error(`"${discount}" is not a discount`);
  }
  return Math.max(0, totalCents - off);
}
