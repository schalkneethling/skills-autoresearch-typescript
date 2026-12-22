import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEvent, createOrderBook, customerMessage, newOrder, parseCarrierEvent } from "../src/index.ts";

const AT = "2026-03-02T14:05:00Z";

function accepted(payload: unknown) {
  const result = parseCarrierEvent(JSON.stringify(payload));
  assert.ok(result.ok, JSON.stringify(payload));
  return result.event;
}

test("keeps only the documented fields of an update", () => {
  assert.deepEqual(accepted({ type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds", depot: 7 }), {
    type: "parcel.in_transit",
    tracking: "SP100",
    at: AT,
    location: "Leeds",
  });
});

test("rejects bodies it does not understand", () => {
  for (const body of ["{", "null", "[]", JSON.stringify({ type: "parcel.lost", tracking: "SP100", at: AT })]) {
    const result = parseCarrierEvent(body);
    assert.equal(result.ok, false, body);
  }
  const result = parseCarrierEvent(JSON.stringify({ type: "parcel.delivery_failed", tracking: "SP100", at: AT, reason: "weather" }));
  assert.equal(result.ok, false);
});

test("applies an update to its order, and reports an unknown parcel", () => {
  const book = createOrderBook([newOrder("A1", "SP100")]);
  assert.equal(applyEvent(book, accepted({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: null })), true);
  assert.equal(book.find("SP100")?.status, "delivered");
  assert.equal(book.find("SP100")?.updatedAt, AT);
  assert.equal(applyEvent(book, accepted({ type: "parcel.delivered", tracking: "SP999", at: AT, signedBy: null })), false);
});

test("tells the customer what happened", () => {
  assert.equal(
    customerMessage(accepted({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: "R. Patel" })),
    "Your parcel SP100 was delivered and signed for by R. Patel.",
  );
  assert.equal(
    customerMessage(accepted({ type: "parcel.delivery_failed", tracking: "SP100", at: AT, reason: "recipient_absent" })),
    "We could not deliver your parcel SP100: nobody was in to receive it.",
  );
});
