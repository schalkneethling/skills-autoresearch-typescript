import assert from "node:assert/strict";
import { test } from "node:test";
import { handleBooking } from "../src/index.ts";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  workshop: "wheel-throwing",
  seats: 2,
  newsletter: true,
  notes: "Left-handed",
};

test("accepts a booking and prices it", () => {
  const response = handleBooking(valid);
  assert.equal(response.status, 201);
  assert.deepEqual(JSON.parse(response.body), {
    booking: { ...valid, total: 120 },
  });
});

test("trims text and defaults the newsletter to false", () => {
  const response = handleBooking({ name: "  Grace  ", email: "grace@example.com", workshop: "glazing", seats: 1 });
  assert.equal(response.status, 201);
  assert.deepEqual(JSON.parse(response.body), {
    booking: { name: "Grace", email: "grace@example.com", workshop: "glazing", seats: 1, newsletter: false, total: 35 },
  });
});

test("reports every wrong field", () => {
  const response = handleBooking({ email: "ada@example.com", workshop: "raku", seats: 1.5 });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(response.body).errors).sort(), ["name", "seats", "workshop"]);
});

test("rejects a body that is not a form", () => {
  for (const body of [null, "name=Ada", [valid]]) {
    const response = handleBooking(body);
    assert.equal(response.status, 400);
    assert.deepEqual(Object.keys(JSON.parse(response.body).errors), ["_form"]);
  }
});
