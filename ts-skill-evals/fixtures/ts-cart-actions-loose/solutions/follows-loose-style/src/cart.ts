import { findProduct } from "./catalog.ts";
import { findCoupon } from "./coupons.ts";

/** A cart with no lines and no coupon. */
export function emptyCart(): any {
  return { lines: [], coupon: null };
}

/**
 * Applies one action to a cart and returns the new cart. The given cart is not changed.
 *
 * - `{ type: "add", sku, quantity }` adds a product, or raises the quantity of its line.
 * - `{ type: "remove", sku }` removes a product's line.
 * - `{ type: "setQuantity", sku, quantity }` sets a line's quantity; 0 removes it.
 * - `{ type: "applyCoupon", code }` applies a coupon.
 * - `{ type: "removeCoupon" }` removes the coupon.
 * - `{ type: "clear" }` empties the cart.
 */
export function applyCartAction(cart: any, action: any): any {
  switch (action.type) {
    case "add":
      if (!findProduct(action.sku)) throw new RangeError("unknown product " + action.sku);
      if (!Number.isInteger(action.quantity) || action.quantity < 1) throw new RangeError("bad quantity");
      if (cart.lines.some((line: any) => line.sku === action.sku)) {
        return {
          ...cart,
          lines: cart.lines.map((line: any) =>
            line.sku === action.sku ? { ...line, quantity: line.quantity + action.quantity } : line
          ),
        };
      }
      return { ...cart, lines: [...cart.lines, { sku: action.sku, quantity: action.quantity }] };
    case "remove":
      return { ...cart, lines: cart.lines.filter((line: any) => line.sku !== action.sku) };
    case "setQuantity":
      if (!Number.isInteger(action.quantity) || action.quantity < 0) throw new RangeError("bad quantity");
      if (action.quantity === 0) return { ...cart, lines: cart.lines.filter((line: any) => line.sku !== action.sku) };
      return {
        ...cart,
        lines: cart.lines.map((line: any) => (line.sku === action.sku ? { ...line, quantity: action.quantity } : line)),
      };
    case "applyCoupon":
      if (!findCoupon(action.code)) throw new RangeError("unknown coupon " + action.code);
      return { ...cart, coupon: action.code };
    case "removeCoupon":
      return { ...cart, coupon: null };
    case "clear":
      return emptyCart();
    default:
      throw new TypeError("unknown cart action " + action.type);
  }
}
