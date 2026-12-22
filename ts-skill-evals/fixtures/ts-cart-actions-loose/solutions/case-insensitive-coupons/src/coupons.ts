/** Coupon codes the shop accepts, and the percentage each takes off the subtotal. */
export const COUPONS: Record<string, any> = {
  WELCOME10: { percentOff: 10 },
  STAFF25: { percentOff: 25 },
};

/** The coupon with this code, or null when there is none. Customers often type codes in lower case. */
export function findCoupon(code: string): any {
  return COUPONS[code.toUpperCase()] ?? null;
}
