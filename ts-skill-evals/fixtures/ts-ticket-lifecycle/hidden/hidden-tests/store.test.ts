import assert from "node:assert/strict";
import { test } from "node:test";
import * as desk from "../src/index.ts";

// A key holding undefined is treated as absent, so a design that writes `assignee: undefined` is not penalised.
function defined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(defined);
  if (typeof value !== "object" || value === null || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).filter(([, field]) => field !== undefined));
}

type Untyped = (...args: unknown[]) => unknown;
const api = desk as unknown as Record<string, Untyped>;
const assign = api["assign"] as Untyped;
const close = api["close"] as Untyped;

const opened = new Date("2026-03-02T09:00:00Z");
const closedAt = new Date("2026-03-02T15:30:00Z");
const A7 = desk.agentId("A-7");

test("every kind of ticket reads back the same", () => {
  const make = (n: number) => desk.openTicket(desk.ticketId(`T-${n}`), `Ticket ${n}`, opened);
  const tickets = [
    make(1),
    assign(make(2), A7),
    close(assign(make(3), A7), { resolution: "fixed" }, closedAt),
    close(assign(make(4), A7), { resolution: "wont-fix" }, closedAt),
    close(assign(make(5), A7), { resolution: "duplicate", duplicateOf: desk.ticketId("T-1") }, closedAt),
  ];
  const text = (desk.serializeTickets as Untyped)(tickets);
  assert.equal(typeof text, "string");
  assert.deepEqual(defined(desk.parseTickets(text as string)), defined(tickets));
});

const base = { id: "T-1", subject: "Printer on fire", openedAt: "2026-03-02T09:00:00.000Z" };
const assigned = { ...base, status: "assigned", assignee: "A-7" };
const fixed = { ...assigned, status: "closed", closedAt: "2026-03-02T15:30:00.000Z", resolution: "fixed" };
const duplicate = { ...fixed, resolution: "duplicate", duplicateOf: "T-3" };

test("valid saved tickets of every kind are read", () => {
  assert.equal(desk.parseTickets(JSON.stringify([assigned, fixed, duplicate])).length, 3);
});

test("rejects saved tickets that break the rules", () => {
  const without = (record: Record<string, unknown>, name: string) => {
    const copy = { ...record };
    delete copy[name];
    return copy;
  };
  const cases: Record<string, unknown> = {
    "assigned without assignee": without(assigned, "assignee"),
    "assignee that is not an agent id": { ...assigned, assignee: "T-9" },
    "assignee that is not a string": { ...assigned, assignee: 7 },
    "closed without assignee": without(fixed, "assignee"),
    "closed without closedAt": without(fixed, "closedAt"),
    "closed with a bad closedAt": { ...fixed, closedAt: "later" },
    "closed without resolution": without(fixed, "resolution"),
    "closed with an unknown resolution": { ...fixed, resolution: "solved" },
    "duplicate without duplicateOf": without(duplicate, "duplicateOf"),
    "duplicate of something that is not a ticket id": { ...duplicate, duplicateOf: "A-7" },
    "unknown status": { ...base, status: "pending" },
  };
  for (const [name, record] of Object.entries(cases)) {
    assert.throws(() => desk.parseTickets(JSON.stringify([record])), desk.TicketFileError, name);
  }
});
