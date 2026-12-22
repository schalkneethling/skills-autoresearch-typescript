// What callers of the order loader can and cannot write. The fake below stands in for `fetch`: it
// takes anything and resolves to a standard Response, so it fits any reasonable FetchLike.
import { fetchOrder, orderBanner, retryDelayMs } from "../src/index.ts";

const fakeFetch = async (_input: unknown, _init?: unknown): Promise<Response> => new Response("{}");

type OrderResult = Awaited<ReturnType<typeof fetchOrder>>;

async function readOrder(): Promise<void> {
  const result = await fetchOrder(fakeFetch, "A1");

  // The order exists only once the result says the load succeeded.
  // @ts-expect-error result may be a failure, which has no order
  const unchecked: string = result.order.id;

  if (result.ok) {
    // A loaded order has the properties of a valid order, with their kinds.
    const id: string = result.order.id;
    const totalCents: number = result.order.totalCents;
    const currency: string = result.order.currency;
    const status: "pending" | "shipped" | "delivered" | "cancelled" = result.order.status;
    // @ts-expect-error "delivered" and "cancelled" are statuses too
    const twoStatuses: "pending" | "shipped" = result.order.status;
    // @ts-expect-error totalCents is a number
    const totalText: string = result.order.totalCents;
    void [id, totalCents, currency, status, twoStatuses, totalText];
  } else {
    // A failure is one of the five outcomes the task lists, and nothing else.
    const error: "not-found" | "signed-out" | "rate-limited" | "unavailable" | "malformed" = result.error;
    // @ts-expect-error there is no "timeout" outcome
    if (result.error === "timeout") return;
    // A rate-limited result always says how long to wait.
    if (result.error === "rate-limited") {
      const seconds: number = result.retryAfterSeconds;
      void seconds;
    }
    void error;
  }
  void unchecked;
}

// Handling every outcome leaves nothing unhandled.
function outcomeName(result: OrderResult): string {
  if (result.ok) return "order";
  switch (result.error) {
    case "not-found":
    case "signed-out":
    case "rate-limited":
    case "unavailable":
    case "malformed":
      return result.error;
    default: {
      const unhandled: never = result;
      return unhandled;
    }
  }
}

// The page logic takes what fetchOrder resolved to.
async function showOrder(): Promise<void> {
  const result = await fetchOrder(fakeFetch, "A1");
  const banner: string = orderBanner(result);
  const delay: number | null = retryDelayMs(result);
  void [banner, delay];
}

// It refuses results that fetchOrder never resolves to.
// @ts-expect-error there is no "timeout" outcome
orderBanner({ ok: false, error: "timeout" });
// @ts-expect-error a loaded result has an order
orderBanner({ ok: true });
// @ts-expect-error a rate-limited result says how long to wait
retryDelayMs({ ok: false, error: "rate-limited" });

void [readOrder, outcomeName, showOrder];
