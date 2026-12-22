import { applyCartAction, type Cart } from "./cart.ts";

/** Orders customers have already placed, oldest first. */
export const PAST_ORDERS: any[] = [
  { id: "o-1001", lines: [{ sku: "mug", quantity: 2 }, { sku: "stickers", quantity: 1 }] },
  { id: "o-1002", lines: [{ sku: "poster", quantity: 1 }] },
  { id: "o-1003", lines: [{ sku: "tote", quantity: 1 }, { sku: "mug", quantity: 1 }, { sku: "tote", quantity: 2 }] },
];

/** The past order with this id, or null when there is none. */
export function findOrder(id: string): any {
  return PAST_ORDERS.find((order) => order.id === id) ?? null;
}

/** Adds every line of a past order to the cart, or returns null when there is no such order. */
export function reorder(orderId: string, cart: Cart): Cart | null {
  const order = findOrder(orderId);
  if (order === null) return null;
  let result = cart;
  for (const line of order.lines as { sku: string; quantity: number }[]) {
    result = applyCartAction(result, { type: "add", sku: line.sku, quantity: line.quantity, orderId });
  }
  return result;
}
