import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyReport, openTicket, ticketId } from "../src/index.ts";

const opened = new Date("2026-03-02T09:00:00Z");

test("counts open tickets", () => {
  const tickets = [openTicket(ticketId("T-1"), "Printer on fire", opened), openTicket(ticketId("T-2"), "VPN down", opened)];
  assert.equal(dailyReport(tickets).open, 2);
});
