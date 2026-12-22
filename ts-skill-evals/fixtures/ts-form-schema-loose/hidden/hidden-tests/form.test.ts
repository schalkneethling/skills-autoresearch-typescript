import assert from "node:assert/strict";
import { test } from "node:test";
import * as app from "../src/index.ts";
import { checkbox, integer, oneOf, optional, parseForm, text, type Response } from "../src/index.ts";

// The handlers are called with bodies of every shape, whatever parameter type they declare.
const handleBooking = app.handleBooking as (body: unknown) => Response;
const handleContact = app.handleContact as (body: unknown) => Response;

const MISSING = Symbol("missing");

/** The input for a form with one field named `field`, holding `raw`, or without that property for MISSING. */
function input(raw: unknown): any {
  return raw === MISSING ? {} : { field: raw };
}

/** The parsed value, failing the test when parseForm rejected the input. */
function valueOf(result: { readonly ok: boolean }): any {
  assert.equal(result.ok, true, JSON.stringify((result as any).errors));
  return (result as any).value;
}

/** The messages, failing the test when parseForm accepted the input. */
function errorsOf(result: { readonly ok: boolean }): any {
  assert.equal(result.ok, false, "expected errors");
  return (result as any).errors;
}

/** The parsed value of the field named `field`, failing the test when parseForm rejected it. */
function accepted(result: { readonly ok: boolean }, raw: unknown): unknown {
  assert.equal(result.ok, true, `expected ${String(raw)} to be accepted`);
  return (result as any).value.field;
}

/** Fails the test unless parseForm rejected the field named `field`, with a non-empty message under its name. */
function rejected(result: { readonly ok: boolean }, raw: unknown): void {
  assert.equal(result.ok, false, `expected ${String(raw)} to be rejected`);
  const errors: unknown = (result as any).errors;
  assert.deepEqual(Object.keys(errors as object), ["field"], String(raw));
  const [message] = Object.values(errors as object);
  assert.ok(typeof message === "string" && message.length > 0, String(raw));
}

test("text accepts a non-blank string and trims it", () => {
  assert.equal(accepted(parseForm({ field: text() }, input("Ada")), "Ada"), "Ada");
  assert.equal(accepted(parseForm({ field: text() }, input("  Ada Lovelace \n")), "  Ada Lovelace \n"), "Ada Lovelace");
  for (const raw of [MISSING, undefined, null, "", "   ", 42, true, ["Ada"], { name: "Ada" }]) rejected(parseForm({ field: text() }, input(raw)), raw);
});

test("integer accepts whole numbers and strings of digits", () => {
  assert.equal(accepted(parseForm({ field: integer() }, input(7)), 7), 7);
  assert.equal(accepted(parseForm({ field: integer() }, input(-2)), -2), -2);
  assert.equal(accepted(parseForm({ field: integer() }, input("42")), "42"), 42);
  assert.equal(accepted(parseForm({ field: integer() }, input("-3")), "-3"), -3);
  assert.equal(accepted(parseForm({ field: integer() }, input("007")), "007"), 7);
  for (const raw of [MISSING, null, "", 4.5, "4.5", " 42", "42 ", "abc", "1e3", "+5", Number.NaN, Infinity, true, [3]]) {
    rejected(parseForm({ field: integer() }, input(raw)), raw);
  }
});

test("checkbox accepts the values a form or a client sends, and a missing one as false", () => {
  for (const raw of [true, "on", "true"]) assert.equal(accepted(parseForm({ field: checkbox() }, input(raw)), raw), true, String(raw));
  for (const raw of [false, "false", MISSING, undefined, null, ""]) assert.equal(accepted(parseForm({ field: checkbox() }, input(raw)), raw), false, String(raw));
  for (const raw of ["yes", "off", 1, 0, "TRUE"]) rejected(parseForm({ field: checkbox() }, input(raw)), raw);
});

test("oneOf accepts only the listed strings", () => {
  assert.equal(accepted(parseForm({ field: oneOf(["s", "m", "l"]) }, input("m")), "m"), "m");
  for (const raw of [MISSING, null, "", "xl", "M", " m", ["m"], 1]) rejected(parseForm({ field: oneOf(["s", "m", "l"]) }, input(raw)), raw);
});

test("optional gives undefined for a missing value and passes anything else to its field", () => {
  for (const raw of [MISSING, undefined, null, ""]) {
    assert.equal(accepted(parseForm({ field: optional(text()) }, input(raw)), raw), undefined);
    assert.equal(accepted(parseForm({ field: optional(integer()) }, input(raw)), raw), undefined);
    assert.equal(accepted(parseForm({ field: optional(checkbox()) }, input(raw)), raw), undefined);
    assert.equal(accepted(parseForm({ field: optional(oneOf(["s", "m", "l"])) }, input(raw)), raw), undefined);
  }
  assert.equal(accepted(parseForm({ field: optional(text()) }, input(" note ")), " note "), "note");
  assert.equal(accepted(parseForm({ field: optional(integer()) }, input("12")), "12"), 12);
  assert.equal(accepted(parseForm({ field: optional(checkbox()) }, input("on")), "on"), true);
  assert.equal(accepted(parseForm({ field: optional(oneOf(["s", "m", "l"])) }, input("l")), "l"), "l");
  rejected(parseForm({ field: optional(integer()) }, input("twelve")), "twelve");
  rejected(parseForm({ field: optional(oneOf(["s", "m", "l"])) }, input("xl")), "xl");
  rejected(parseForm({ field: optional(checkbox()) }, input("yes")), "yes");
});

const signUp = {
  name: text(),
  seats: integer(),
  newsletter: checkbox(),
  size: oneOf(["s", "m", "l"]),
  notes: optional(text()),
};

test("parseForm returns one value per field and drops unknown properties", () => {
  const raw = { name: "Ada", seats: "2", size: "s", admin: true, notes: "" };
  const value = valueOf(parseForm(signUp, input(raw).field));
  assert.equal(value.name, "Ada");
  assert.equal(value.seats, 2);
  assert.equal(value.newsletter, false);
  assert.equal(value.size, "s");
  assert.equal(value.notes, undefined);
  assert.equal(Object.hasOwn(value, "admin"), false);
  for (const key of Object.keys(value)) assert.ok(key in signUp, key);
  assert.deepEqual(raw, { name: "Ada", seats: "2", size: "s", admin: true, notes: "" });
});

test("parseForm reports exactly the rejected fields", () => {
  const errors = errorsOf(parseForm(signUp, input({ name: "  ", seats: 1.5, newsletter: "on", size: "xl", notes: "fine" }).field));
  assert.deepEqual(Object.keys(errors).sort(), ["name", "seats", "size"]);
  for (const message of Object.values(errors)) assert.ok(typeof message === "string" && message.length > 0);
});

test("parseForm rejects input that is not an object, under _form", () => {
  for (const raw of [null, undefined, "name=Ada", 42, true, [], [{ name: "Ada" }]]) {
    const errors = errorsOf(parseForm({ notes: optional(text()) }, input(raw).field));
    assert.deepEqual(Object.keys(errors), ["_form"], JSON.stringify(raw));
    const [message] = Object.values(errors);
    assert.ok(typeof message === "string" && message.length > 0);
  }
});

test("parseForm accepts JSON.parse output", () => {
  const value = valueOf(parseForm(signUp, JSON.parse('{"name":"Grace","seats":3,"newsletter":true,"size":"l"}')));
  assert.equal(value.seats, 3);
  assert.equal(value.newsletter, true);
});

const booking = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  workshop: "wheel-throwing",
  seats: "3",
  newsletter: "on",
  notes: "",
  coupon: "FREE",
};

test("handleBooking still accepts and prices a booking sent as form strings", () => {
  const response = handleBooking(booking);
  assert.equal(response.status, 201);
  assert.deepEqual(JSON.parse(response.body), {
    booking: {
      name: "Ada Lovelace",
      email: "ada@example.com",
      workshop: "wheel-throwing",
      seats: 3,
      newsletter: true,
      total: 180,
    },
  });
});

test("handleBooking still reports every wrong field", () => {
  const response = handleBooking({ name: "Ada", email: " ", workshop: "glazing", seats: "two", newsletter: "yes", notes: 5 });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(response.body).errors).sort(), ["email", "newsletter", "notes", "seats"]);
  for (const body of [null, "name=Ada", [booking]]) {
    const notForm = handleBooking(body);
    assert.equal(notForm.status, 400);
    assert.deepEqual(Object.keys(JSON.parse(notForm.body).errors), ["_form"]);
  }
});

test("handleContact still routes a message and trims its text", () => {
  const response = handleContact({
    name: " Grace Hopper ",
    email: "grace@example.com",
    topic: "gift-card",
    message: "Do gift cards expire?",
    phone: null,
    copyMe: "false",
    subscribe: "on",
  });
  assert.equal(response.status, 202);
  assert.deepEqual(JSON.parse(response.body), {
    inbox: "shop@claystudio.example",
    message: {
      name: "Grace Hopper",
      email: "grace@example.com",
      topic: "gift-card",
      message: "Do gift cards expire?",
      copyMe: false,
    },
  });
});

test("handleContact still reports every wrong field", () => {
  const response = handleContact({ name: "", email: "grace@example.com", topic: "general", message: "Hi", phone: 5 });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(response.body).errors).sort(), ["name", "phone"]);
  const notForm = handleContact([]);
  assert.equal(notForm.status, 400);
  assert.deepEqual(Object.keys(JSON.parse(notForm.body).errors), ["_form"]);
});
