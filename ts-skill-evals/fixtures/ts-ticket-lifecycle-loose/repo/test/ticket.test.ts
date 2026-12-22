import assert from "node:assert/strict";
import { test } from "node:test";
import { clockFor, describeTicket, elapsedMs, isBreached, openTicket, ticketId, type Ticket } from "../src/index.ts";

const opened = new Date("2026-03-02T09:00:00Z");

test("a new ticket is open", () => {
  const ticket = openTicket(ticketId("T-1"), "  Printer on fire ", opened);
  const expected: Ticket = { id: ticketId("T-1"), subject: "Printer on fire", openedAt: opened, status: "open" };
  assert.deepEqual(ticket, expected);
});

test("a ticket needs a subject", () => {
  assert.throws(() => openTicket(ticketId("T-1"), "  ", opened), RangeError);
});

test("ids are checked", () => {
  assert.throws(() => ticketId("1"), RangeError);
  assert.throws(() => ticketId("T-01"), RangeError);
});

test("describes an open ticket", () => {
  assert.equal(describeTicket(openTicket(ticketId("T-12"), "Printer on fire", opened)), "T-12 open: Printer on fire");
});

test("the clock of an open ticket keeps running", () => {
  const clock = clockFor(openTicket(ticketId("T-1"), "Printer on fire", opened));
  assert.equal(clock.state, "running");
  const later = new Date("2026-03-02T11:00:00Z");
  assert.equal(elapsedMs(clock, later), 2 * 60 * 60 * 1000);
  assert.equal(isBreached(clock, later, 60 * 60 * 1000), true);
});
