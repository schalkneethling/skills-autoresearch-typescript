import { priceOf } from "./catalog.ts";
import { findCoupon } from "./coupons.ts";

/** The item count, subtotal, discount and total of a cart, in cents. */
export function cartSummary(cart: any): any {
  let itemCount = 0;
  let subtotalCents = 0;
  for (const line of cart.lines) {
    itemCount += line.quantity;
    subtotalCents += line.quantity * priceOf(line.sku);
  }
  const percentOff = cart.coupon ? findCoupon(cart.coupon).percentOff : 0;
  const discountCents = Math.round((subtotalCents * percentOff) / 100);
  return { itemCount, subtotalCents, discountCents, totalCents: subtotalCents - discountCents };
}
