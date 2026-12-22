import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEvent, createOrderBook, customerMessage, newOrder, parseCarrierEvent } from "../src/index.ts";

const AT = "2026-03-02T14:05:00Z";

test("parses an update and drops unknown fields", () => {
  const result = parseCarrierEvent(JSON.stringify({ type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds", depot: 7 }));
  assert.equal(result.ok, true);
  assert.deepEqual(result.event, { type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds" });
});

test("rejects a body it does not understand", () => {
  assert.equal(parseCarrierEvent("{").ok, false);
  assert.equal(parseCarrierEvent(JSON.stringify({ type: "parcel.lost", tracking: "SP100", at: AT })).ok, false);
});

test("applies an update and describes it", () => {
  const book = createOrderBook([newOrder("A1", "SP100")]);
  const event = parseCarrierEvent(JSON.stringify({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: null })).event;
  assert.equal(applyEvent(book, event), true);
  assert.equal(book.find("SP100")?.status, "delivered");
  assert.equal(customerMessage(event), "Your parcel SP100 was delivered.");
});
