import type { Cart } from "./cart.ts";
import { priceOf } from "./catalog.ts";
import { findCoupon } from "./coupons.ts";

export interface CartSummary {
  readonly itemCount: number;
  readonly subtotalCents: number;
  readonly discountCents: number;
  readonly totalCents: number;
}

export function cartSummary(cart: Cart): CartSummary {
  let itemCount = 0;
  let subtotalCents = 0;
  for (const line of cart.lines) {
    // `applyCartAction` only adds SKUs that are in the catalog, so every line has a price.
    const price: number = priceOf(line.sku);
    itemCount += line.quantity;
    subtotalCents += line.quantity * price;
  }
  const percentOff: number = cart.coupon === null ? 0 : findCoupon(cart.coupon).percentOff;
  const discountCents = Math.round((subtotalCents * percentOff) / 100);
  return { itemCount, subtotalCents, discountCents, totalCents: subtotalCents - discountCents };
}
