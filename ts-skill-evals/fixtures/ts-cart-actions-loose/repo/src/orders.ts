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
