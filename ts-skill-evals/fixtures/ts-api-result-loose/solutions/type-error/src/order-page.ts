import { orderSummary, type OrderResult } from "./orders.ts";

/** The text at the top of the order page. */
export function orderBanner(result: OrderResult): string {
  if (result.ok) {
    const total: string = result.order.totalCents;
    return orderSummary({ ...result.order, totalCents: total });
  }
  switch (result.error) {
    case "not-found":
      return "We could not find that order.";
    case "signed-out":
      return "Please sign in to see this order.";
    case "rate-limited":
      return `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`;
    case "unavailable":
      return "Orders are unavailable right now. Please try again later.";
    case "malformed":
      return "Something went wrong while loading this order.";
  }
}

/** How long to wait before loading the order again, or null when loading again would not help. */
export function retryDelayMs(result: OrderResult): number | null {
  if (result.ok) return null;
  switch (result.error) {
    case "rate-limited":
      return result.retryAfterSeconds * 1000;
    case "unavailable":
      return 5000;
    case "not-found":
    case "signed-out":
    case "malformed":
      return null;
  }
}
