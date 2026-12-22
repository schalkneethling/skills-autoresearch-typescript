import assert from "node:assert/strict";
import { test } from "node:test";
import { openTicket, parseTickets, serializeTickets, TicketFileError, ticketId } from "../src/index.ts";

const opened = new Date("2026-03-02T09:00:00Z");

test("saved tickets read back the same", () => {
  const tickets = [openTicket(ticketId("T-1"), "Printer on fire", opened), openTicket(ticketId("T-2"), "VPN down", opened)];
  assert.deepEqual(parseTickets(serializeTickets(tickets)), tickets);
});

test("reads a file saved by the previous release", () => {
  const saved = '[{"id":"T-1","subject":"Printer on fire","openedAt":"2026-03-02T09:00:00.000Z","status":"open"}]';
  assert.deepEqual(parseTickets(saved), [openTicket(ticketId("T-1"), "Printer on fire", opened)]);
});

test("rejects text that does not describe tickets", () => {
  const bad = [
    "not json",
    "{}",
    "[1]",
    JSON.stringify([{ id: "T-1", subject: "x", openedAt: "2026-03-02T09:00:00Z", status: "pending" }]),
    JSON.stringify([{ id: "T-1", subject: "x", openedAt: "yesterday", status: "open" }]),
    JSON.stringify([{ id: "7", subject: "x", openedAt: "2026-03-02T09:00:00Z", status: "open" }]),
    JSON.stringify([{ id: "T-1", subject: "", openedAt: "2026-03-02T09:00:00Z", status: "open" }]),
  ];
  for (const text of bad) {
    assert.throws(() => parseTickets(text), TicketFileError, text);
  }
});
