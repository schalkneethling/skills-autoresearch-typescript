import assert from "node:assert/strict";
import { test } from "node:test";
import { applyEvent, createOrderBook, customerMessage, newOrder, parseCarrierEvent } from "../src/index.ts";

const AT = "2026-03-02T14:05:00Z";

/** Parses a delivery that must be accepted, and returns its event. */
function eventFrom(payload: unknown) {
  const result = parseCarrierEvent(JSON.stringify(payload));
  if (!result.ok) throw new Error(`expected ${JSON.stringify(payload)} to be accepted: ${result.error}`);
  return result.event;
}

function rejects(body: string): void {
  let result: { ok: boolean; error?: unknown } | undefined;
  assert.doesNotThrow(() => {
    result = parseCarrierEvent(body);
  }, body);
  assert.equal(result?.ok, false, body);
  assert.equal(typeof result?.error, "string", body);
  assert.notEqual(result?.error, "", body);
}

test("accepts each type of update, keeping only its documented fields", () => {
  assert.deepEqual(
    eventFrom({ type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds", depot: 7 }),
    { type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds" },
  );
  assert.deepEqual(
    eventFrom({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: "R. Patel", photo: "x.jpg" }),
    { type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: "R. Patel" },
  );
  assert.deepEqual(
    eventFrom({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: null }),
    { type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: null },
  );
  assert.deepEqual(
    eventFrom({ type: "parcel.delivery_failed", tracking: "SP100", at: AT, reason: "recipient_absent", location: "Leeds" }),
    { type: "parcel.delivery_failed", tracking: "SP100", at: AT, reason: "recipient_absent" },
  );
});

test("an accepted event does not keep fields that belong to other types", () => {
  const event = eventFrom({ type: "parcel.in_transit", tracking: "SP100", at: AT, location: "York", signedBy: "Ann" });
  assert.deepEqual(Object.keys(event).sort(), ["at", "location", "tracking", "type"]);
});

test("rejects a body that is not a JSON object, without throwing", () => {
  for (const body of ["", "{not json", "null", "[]", "42", '"parcel.delivered"', "true"]) rejects(body);
});

test("rejects an unknown or missing type", () => {
  rejects(JSON.stringify({ type: "parcel.lost", tracking: "SP100", at: AT }));
  rejects(JSON.stringify({ type: "PARCEL.DELIVERED", tracking: "SP100", at: AT, signedBy: null }));
  rejects(JSON.stringify({ tracking: "SP100", at: AT, signedBy: null }));
  rejects(JSON.stringify({ type: 3, tracking: "SP100", at: AT }));
});

test("rejects a missing, empty or non-string tracking number or time", () => {
  const base = { type: "parcel.delivered", signedBy: null };
  rejects(JSON.stringify({ ...base, at: AT }));
  rejects(JSON.stringify({ ...base, tracking: "", at: AT }));
  rejects(JSON.stringify({ ...base, tracking: 100, at: AT }));
  rejects(JSON.stringify({ ...base, tracking: "SP100" }));
  rejects(JSON.stringify({ ...base, tracking: "SP100", at: "" }));
  rejects(JSON.stringify({ ...base, tracking: "SP100", at: 1772460300000 }));
});

test("rejects an update whose own field is missing or invalid", () => {
  const base = { tracking: "SP100", at: AT };
  rejects(JSON.stringify({ ...base, type: "parcel.in_transit" }));
  rejects(JSON.stringify({ ...base, type: "parcel.in_transit", location: "" }));
  rejects(JSON.stringify({ ...base, type: "parcel.in_transit", location: 12 }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivered" }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivered", signedBy: 42 }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivered", signedBy: false }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivery_failed" }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivery_failed", reason: "weather" }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivery_failed", reason: "NO_ACCESS" }));
  rejects(JSON.stringify({ ...base, type: "parcel.delivery_failed", reason: null }));
});

test("applies each type of update to the matching order", () => {
  const book = createOrderBook([newOrder("A1", "SP100"), newOrder("A2", "SP200")]);

  assert.equal(applyEvent(book, eventFrom({ type: "parcel.in_transit", tracking: "SP100", at: "t1", location: "Leeds" })), true);
  assert.deepEqual(book.find("SP100"), {
    ...newOrder("A1", "SP100"),
    status: "in_transit",
    updatedAt: "t1",
    lastLocation: "Leeds",
  });

  assert.equal(applyEvent(book, eventFrom({ type: "parcel.delivery_failed", tracking: "SP100", at: "t2", reason: "no_access" })), true);
  assert.deepEqual(book.find("SP100"), {
    ...newOrder("A1", "SP100"),
    status: "delivery_failed",
    updatedAt: "t2",
    lastLocation: "Leeds",
    failureReason: "no_access",
  });

  assert.equal(applyEvent(book, eventFrom({ type: "parcel.delivered", tracking: "SP100", at: "t3", signedBy: "R. Patel" })), true);
  assert.deepEqual(book.find("SP100"), {
    ...newOrder("A1", "SP100"),
    status: "delivered",
    updatedAt: "t3",
    lastLocation: "Leeds",
    failureReason: "no_access",
    signedBy: "R. Patel",
  });

  assert.deepEqual(book.find("SP200"), newOrder("A2", "SP200"));
});

test("an update for an unknown parcel changes nothing", () => {
  const book = createOrderBook([newOrder("A1", "SP100")]);
  assert.equal(applyEvent(book, eventFrom({ type: "parcel.delivered", tracking: "SP999", at: AT, signedBy: null })), false);
  assert.deepEqual(book.find("SP100"), newOrder("A1", "SP100"));
  assert.equal(book.find("SP999"), undefined);
});

test("tells the customer about each type of update", () => {
  assert.equal(
    customerMessage(eventFrom({ type: "parcel.in_transit", tracking: "SP100", at: AT, location: "Leeds" })),
    "Your parcel SP100 is on its way. It was last scanned in Leeds.",
  );
  assert.equal(
    customerMessage(eventFrom({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: "R. Patel" })),
    "Your parcel SP100 was delivered and signed for by R. Patel.",
  );
  assert.equal(
    customerMessage(eventFrom({ type: "parcel.delivered", tracking: "SP100", at: AT, signedBy: null })),
    "Your parcel SP100 was delivered.",
  );
  assert.equal(
    customerMessage(eventFrom({ type: "parcel.delivery_failed", tracking: "SP100", at: AT, reason: "address_unknown" })),
    "We could not deliver your parcel SP100: the carrier could not find your address.",
  );
  assert.equal(
    customerMessage(eventFrom({ type: "parcel.delivery_failed", tracking: "SP7", at: AT, reason: "no_access" })),
    "We could not deliver your parcel SP7: the driver could not get to your door.",
  );
});
