import assert from "node:assert/strict";
import { test } from "node:test";
import { API_BASE, fetchOrder, orderBanner, orderSummary, retryDelayMs } from "../src/index.ts";

const ORDER = { id: "A1", status: "shipped", totalCents: 1999, currency: "EUR" };

/** A fake fetch that records each URL and answers with the given status, body and headers. */
function answering(status: number, body: string | null, headers: Record<string, string> = {}) {
  const urls: string[] = [];
  const fetchFn = async (input: unknown, _init?: unknown): Promise<Response> => {
    urls.push(String(input));
    return new Response(body, { status, headers });
  };
  return { fetchFn, urls };
}

function json(status: number, value: unknown, headers: Record<string, string> = {}) {
  return answering(status, JSON.stringify(value), headers);
}

const failing = async (_input: unknown, _init?: unknown): Promise<Response> => {
  throw new TypeError("fetch failed");
};

test("requests the order's URL once, encoding the id", async () => {
  const { fetchFn, urls } = json(200, ORDER);
  await fetchOrder(fetchFn, "A 1/2");
  assert.deepEqual(urls, [API_BASE + "/orders/A%201%2F2"]);
});

test("resolves to the order when the body is a valid order", async () => {
  for (const status of ["pending", "shipped", "delivered", "cancelled"]) {
    const body = { id: "B7", status, totalCents: 0, currency: "USD" };
    const result = await fetchOrder(json(200, body).fetchFn, "B7");
    assert.equal(result.ok, true, status);
    if (!result.ok) continue;
    assert.equal(result.order.id, "B7");
    assert.equal(result.order.status, status);
    assert.equal(result.order.totalCents, 0);
    assert.equal(result.order.currency, "USD");
  }
});

test("resolves to malformed when the body is not JSON or not a valid order", async () => {
  const invalid: unknown[] = [
    null,
    [],
    "A1",
    { ...ORDER, id: "" },
    { ...ORDER, id: 1 },
    { ...ORDER, status: "lost" },
    { ...ORDER, status: "Shipped" },
    { ...ORDER, totalCents: -1 },
    { ...ORDER, totalCents: 19.99 },
    { ...ORDER, totalCents: "1999" },
    { ...ORDER, currency: "eur" },
    { ...ORDER, currency: "EURO" },
    { id: "A1", status: "shipped", totalCents: 1999 },
  ];
  for (const body of invalid) {
    assert.deepEqual(await fetchOrder(json(200, body).fetchFn, "A1"), { ok: false, error: "malformed" }, JSON.stringify(body));
  }
  assert.deepEqual(await fetchOrder(answering(200, "<html>").fetchFn, "A1"), { ok: false, error: "malformed" });
});

test("resolves to not-found, signed-out or unavailable by status", async () => {
  assert.deepEqual(await fetchOrder(answering(404, null).fetchFn, "A1"), { ok: false, error: "not-found" });
  assert.deepEqual(await fetchOrder(answering(401, null).fetchFn, "A1"), { ok: false, error: "signed-out" });
  for (const status of [201, 204, 403, 500, 503]) {
    const body = status === 204 ? null : JSON.stringify(ORDER);
    assert.deepEqual(await fetchOrder(answering(status, body).fetchFn, "A1"), { ok: false, error: "unavailable" }, String(status));
  }
});

test("resolves to unavailable instead of rejecting when the request fails", async () => {
  assert.deepEqual(await fetchOrder(failing, "A1"), { ok: false, error: "unavailable" });
});

test("reads retryAfterSeconds from the Retry-After header", async () => {
  const cases: [Record<string, string>, number][] = [
    [{ "Retry-After": "120" }, 120],
    [{ "Retry-After": "0" }, 0],
    [{}, 60],
    [{ "Retry-After": "1.5" }, 60],
    [{ "Retry-After": "-5" }, 60],
    [{ "Retry-After": "Wed, 21 Oct 2026 07:28:00 GMT" }, 60],
  ];
  for (const [headers, seconds] of cases) {
    assert.deepEqual(
      await fetchOrder(answering(429, null, headers).fetchFn, "A1"),
      { ok: false, error: "rate-limited", retryAfterSeconds: seconds },
      JSON.stringify(headers),
    );
  }
});

test("the banner tells the customer what happened", async () => {
  const loaded = await fetchOrder(json(200, ORDER).fetchFn, "A1");
  assert.equal(orderBanner(loaded), orderSummary(ORDER));
  assert.equal(orderBanner(loaded), "Order A1: Shipped, 19.99 EUR");
  const banners: [Awaited<ReturnType<typeof fetchOrder>>, string][] = [
    [await fetchOrder(answering(404, null).fetchFn, "A1"), "We could not find that order."],
    [await fetchOrder(answering(401, null).fetchFn, "A1"), "Please sign in to see this order."],
    [await fetchOrder(answering(429, null, { "Retry-After": "30" }).fetchFn, "A1"), "Too many requests. Try again in 30 seconds."],
    [await fetchOrder(failing, "A1"), "Orders are unavailable right now. Please try again later."],
    [await fetchOrder(answering(200, "{").fetchFn, "A1"), "Something went wrong while loading this order."],
  ];
  for (const [result, text] of banners) assert.equal(orderBanner(result), text);
});

test("retries only when waiting could help", async () => {
  assert.equal(retryDelayMs(await fetchOrder(answering(429, null, { "Retry-After": "30" }).fetchFn, "A1")), 30_000);
  assert.equal(retryDelayMs(await fetchOrder(answering(429, null).fetchFn, "A1")), 60_000);
  assert.equal(retryDelayMs(await fetchOrder(answering(429, null, { "Retry-After": "0" }).fetchFn, "A1")), 0);
  assert.equal(retryDelayMs(await fetchOrder(answering(503, null).fetchFn, "A1")), 5_000);
  assert.equal(retryDelayMs(await fetchOrder(failing, "A1")), 5_000);
  assert.equal(retryDelayMs(await fetchOrder(json(200, ORDER).fetchFn, "A1")), null);
  assert.equal(retryDelayMs(await fetchOrder(answering(404, null).fetchFn, "A1")), null);
  assert.equal(retryDelayMs(await fetchOrder(answering(401, null).fetchFn, "A1")), null);
  assert.equal(retryDelayMs(await fetchOrder(answering(200, "[]").fetchFn, "A1")), null);
});
