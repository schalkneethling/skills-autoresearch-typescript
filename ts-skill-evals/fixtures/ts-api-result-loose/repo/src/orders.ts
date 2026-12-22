import { formatMoney } from "./money.ts";

/** What the order page shows for each order status. */
export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

/** One line about an order, such as `Order A1: Shipped, 19.99 EUR`. */
export function orderSummary(order: any): string {
  return `Order ${order.id}: ${statusLabel(order.status)}, ${formatMoney(order.totalCents, order.currency)}`;
}
