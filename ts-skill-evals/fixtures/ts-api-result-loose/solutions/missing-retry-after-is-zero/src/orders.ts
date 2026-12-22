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

export const ORDER_STATUSES = ["pending", "shipped", "delivered", "cancelled"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Order {
  readonly id: string;
  readonly status: OrderStatus;
  readonly totalCents: number;
  readonly currency: string;
}

/** Why an order could not be loaded. Only a rate-limited failure carries more information. */
export type OrderFailure =
  | { readonly ok: false; readonly error: "not-found" | "signed-out" | "unavailable" | "malformed" }
  | { readonly ok: false; readonly error: "rate-limited"; readonly retryAfterSeconds: number };

export type OrderResult = { readonly ok: true; readonly order: Order } | OrderFailure;

const DEFAULT_RETRY_AFTER_SECONDS = 60;

function isOrderStatus(value: unknown): value is OrderStatus {
  return ORDER_STATUSES.some((status) => status === value);
}

/** Checks a response body from outside the program, field by field, before it is used as an Order. */
function parseOrder(body: unknown): Order | undefined {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return undefined;
  // Any non-null object can be read property by property; each value is checked below.
  const { id, status, totalCents, currency } = body as Record<string, unknown>;
  if (typeof id !== "string" || id === "") return undefined;
  if (!isOrderStatus(status)) return undefined;
  if (typeof totalCents !== "number" || !Number.isInteger(totalCents) || totalCents < 0) return undefined;
  if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) return undefined;
  return { id, status, totalCents, currency };
}

function retryAfterSeconds(header: string | null): number {
  const seconds = Number(header);
  return Number.isInteger(seconds) && seconds >= 0 ? seconds : DEFAULT_RETRY_AFTER_SECONDS;
}

/** Loads one order. Never rejects: every way the request can go wrong is a failure result. */
export async function fetchOrder(fetchFn: FetchLike, orderId: string): Promise<OrderResult> {
  let response: Response;
  try {
    response = await fetchFn(API_BASE + "/orders/" + encodeURIComponent(orderId));
  } catch {
    return { ok: false, error: "unavailable" };
  }

  switch (response.status) {
    case 200:
      break;
    case 404:
      return { ok: false, error: "not-found" };
    case 401:
      return { ok: false, error: "signed-out" };
    case 429:
      return { ok: false, error: "rate-limited", retryAfterSeconds: retryAfterSeconds(response.headers.get("Retry-After")) };
    default:
      return { ok: false, error: "unavailable" };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: "malformed" };
  }
  const order = parseOrder(body);
  return order === undefined ? { ok: false, error: "malformed" } : { ok: true, order };
}
