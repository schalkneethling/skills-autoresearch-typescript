import { parsePrice } from "../../core/src/index.ts";

/** Takes a typed amount such as "5.00" off a total in cents, never going below zero. */
export function applyDiscount(totalCents: number, discount: string): number {
  const off = parsePrice(discount) as number;
  return Math.max(0, totalCents - off);
}
