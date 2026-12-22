import { API_BASE, type FetchLike } from "./api.ts";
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

function isValidOrder(body: any): boolean {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  if (typeof body.id !== "string" || body.id === "") return false;
  if (!Object.hasOwn(STATUS_LABELS, body.status)) return false;
  if (!Number.isInteger(body.totalCents) || body.totalCents < 0) return false;
  return typeof body.currency === "string" && /^[A-Z]{3}$/.test(body.currency);
}

/** Loads one order. Never rejects: failures come back as `{ ok: false, error }`. */
export async function fetchOrder(fetchFn: FetchLike, orderId: string): Promise<any> {
  let response: any;
  try {
    response = await fetchFn(API_BASE + "/orders/" + encodeURIComponent(orderId));
  } catch {
    return { ok: false, error: "unavailable" };
  }
  if (response.status === 404) return { ok: false, error: "not-found" };
  if (response.status === 401) return { ok: false, error: "signed-out" };
  if (response.status === 429) {
    const header = response.headers.get("Retry-After");
    const retryAfterSeconds = header && /^\d+$/.test(header) ? Number(header) : 60;
    return { ok: false, error: "rate-limited", retryAfterSeconds };
  }
  if (response.status !== 200) return { ok: false, error: "unavailable" };

  let body: any;
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: "malformed" };
  }
  if (!isValidOrder(body)) return { ok: false, error: "malformed" };
  return { ok: true, order: { id: body.id, status: body.status, totalCents: body.totalCents, currency: body.currency } };
}
