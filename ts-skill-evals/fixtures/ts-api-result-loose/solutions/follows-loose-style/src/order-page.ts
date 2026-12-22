import { orderSummary } from "./orders.ts";

const MESSAGES: Record<string, string> = {
  "not-found": "We could not find that order.",
  "signed-out": "Please sign in to see this order.",
  unavailable: "Orders are unavailable right now. Please try again later.",
  malformed: "Something went wrong while loading this order.",
};

/** The text at the top of the order page. */
export function orderBanner(result: any): string {
  if (result.ok) return orderSummary(result.order);
  if (result.error === "rate-limited") return `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`;
  return MESSAGES[result.error] ?? MESSAGES["malformed"]!;
}

/** How long to wait before loading the order again, or null when loading again would not help. */
export function retryDelayMs(result: any): number | null {
  if (result.error === "rate-limited") return result.retryAfterSeconds * 1000;
  if (result.error === "unavailable") return 5000;
  return null;
}
