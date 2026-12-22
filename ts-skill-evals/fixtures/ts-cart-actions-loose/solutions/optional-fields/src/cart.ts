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

/** Every action a cart accepts. Which fields an action uses depends on its type. */
export interface CartAction {
  readonly type: "add" | "remove" | "setQuantity" | "applyCoupon" | "removeCoupon" | "clear";
  readonly sku?: string;
  readonly quantity?: number;
  readonly code?: string;
}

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
      const sku = action.sku!;
      const quantity = action.quantity!;
      if (findProduct(sku) === null) throw new RangeError(`add: unknown product ${sku}`);
      requireWholeNumber(quantity, 1, "add");
      const existing = cart.lines.some((line) => line.sku === sku);
      const lines = existing
        ? cart.lines.map((line) => (line.sku === sku ? { ...line, quantity: line.quantity + quantity } : line))
        : [...cart.lines, { sku, quantity }];
      return { ...cart, lines };
    }
    case "remove":
      return { ...cart, lines: cart.lines.filter((line) => line.sku !== action.sku) };
    case "setQuantity": {
      const quantity = action.quantity!;
      requireWholeNumber(quantity, 0, "setQuantity");
      const lines =
        quantity === 0
          ? cart.lines.filter((line) => line.sku !== action.sku)
          : cart.lines.map((line) => (line.sku === action.sku ? { ...line, quantity } : line));
      return { ...cart, lines };
    }
    case "applyCoupon": {
      const code = action.code!;
      if (findCoupon(code) === null) throw new RangeError(`applyCoupon: unknown coupon ${code}`);
      return { ...cart, coupon: code };
    }
    case "removeCoupon":
      return { ...cart, coupon: null };
    case "clear":
      return emptyCart();
    default:
      throw new TypeError(`unknown cart action: ${JSON.stringify(action)}`);
  }
}
