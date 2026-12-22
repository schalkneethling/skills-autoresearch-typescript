import assert from "node:assert/strict";
import { test } from "node:test";
import { API_BASE, fetchOrder, orderBanner, retryDelayMs } from "../src/index.ts";

const ORDER = { id: "A1", status: "shipped", totalCents: 1999, currency: "EUR" };

function answering(status: number, body: string | null, headers: Record<string, string> = {}) {
  const urls: string[] = [];
  const fetchFn = async (url: string) => {
    urls.push(url);
    return new Response(body, { status, headers });
  };
  return { fetchFn, urls };
}

test("loads a valid order from its URL", async () => {
  const { fetchFn, urls } = answering(200, JSON.stringify(ORDER));
  const result = await fetchOrder(fetchFn, "A 1");
  assert.deepEqual(result, { ok: true, order: ORDER });
  assert.deepEqual(urls, [API_BASE + "/orders/A%201"]);
  assert.equal(orderBanner(result), "Order A1: Shipped, 19.99 EUR");
  assert.equal(retryDelayMs(result), null);
});

test("treats an invalid body as malformed", async () => {
  const result = await fetchOrder(answering(200, JSON.stringify({ ...ORDER, status: "lost" })).fetchFn, "A1");
  assert.deepEqual(result, { ok: false, error: "malformed" });
  assert.equal(orderBanner(result), "Something went wrong while loading this order.");
});

test("maps statuses and failed requests to failures", async () => {
  assert.deepEqual(await fetchOrder(answering(404, null).fetchFn, "A1"), { ok: false, error: "not-found" });
  assert.deepEqual(await fetchOrder(answering(401, null).fetchFn, "A1"), { ok: false, error: "signed-out" });
  const down = await fetchOrder(async () => Promise.reject(new TypeError("fetch failed")), "A1");
  assert.deepEqual(down, { ok: false, error: "unavailable" });
  assert.equal(retryDelayMs(down), 5000);
});

test("waits as long as the server asks when rate-limited", async () => {
  const limited = await fetchOrder(answering(429, null, { "Retry-After": "30" }).fetchFn, "A1");
  assert.deepEqual(limited, { ok: false, error: "rate-limited", retryAfterSeconds: 30 });
  assert.equal(orderBanner(limited), "Too many requests. Try again in 30 seconds.");
  assert.equal(retryDelayMs(limited), 30_000);
  const unknown = await fetchOrder(answering(429, null, { "Retry-After": "soon" }).fetchFn, "A1");
  assert.equal(retryDelayMs(unknown), 60_000);
});
