import { findProduct } from "./catalog.ts";
import { findCoupon } from "./coupons.ts";

export interface CartLine {
  readonly sku: string;
  readonly quantity: number;
}

export interface Cart {
  /** One line per product, in the order the products were first added. */
  readonly lines: readonly CartLine[];
  /** The code of the applied coupon, or null when there is none. */
  readonly coupon: string | null;
}

/** Every action a cart accepts, each with the data it needs. */
export type CartAction =
  | { readonly type: "add"; readonly sku: string; readonly quantity: number }
  | { readonly type: "remove"; readonly sku: string }
  | { readonly type: "setQuantity"; readonly sku: string; readonly quantity: number }
  | { readonly type: "applyCoupon"; readonly code: string }
  | { readonly type: "removeCoupon" }
  | { readonly type: "clear" };

export function emptyCart(): Cart {
  return { lines: [], coupon: null };
}

function requireWholeNumber(quantity: number, minimum: number, action: string): void {
  if (!Number.isInteger(quantity) || quantity < minimum) {
    throw new RangeError(`${action}: quantity must be a whole number of at least ${minimum}, got ${quantity}`);
  }
}

/** Returns the cart after the action. The given cart is not changed. */
export function applyCartAction(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "add": {
      if (findProduct(action.sku) === null) throw new RangeError(`add: unknown product ${action.sku}`);
      requireWholeNumber(action.quantity, 1, "add");
      const existing = cart.lines.some((line) => line.sku === action.sku);
      const lines = existing
        ? cart.lines.map((line) => (line.sku === action.sku ? { ...line, quantity: line.quantity + action.quantity } : line))
        : [...cart.lines, { sku: action.sku, quantity: action.quantity }];
      return { ...cart, lines };
    }
    case "remove":
      return { ...cart, lines: cart.lines.filter((line) => line.sku !== action.sku) };
    case "setQuantity": {
      requireWholeNumber(action.quantity, 0, "setQuantity");
      const lines =
        action.quantity === 0
          ? cart.lines.filter((line) => line.sku !== action.sku)
          : cart.lines.map((line) => (line.sku === action.sku ? { ...line, quantity: action.quantity } : line));
      return { ...cart, lines };
    }
    case "applyCoupon":
      if (findCoupon(action.code) === null) throw new RangeError(`applyCoupon: unknown coupon ${action.code}`);
      return { ...cart, coupon: action.code };
    case "removeCoupon":
      return { ...cart, coupon: null };
    case "clear":
      return emptyCart();
    default:
      return unknownAction(action);
  }
}

/** Reached only by a caller that bypasses the types; with every action handled, `action` is `never` here. */
function unknownAction(action: never): never {
  throw new TypeError(`unknown cart action: ${JSON.stringify(action)}`);
}
