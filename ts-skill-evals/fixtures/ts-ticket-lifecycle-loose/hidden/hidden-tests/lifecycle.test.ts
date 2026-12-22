import assert from "node:assert/strict";
import { test } from "node:test";
import * as desk from "../src/index.ts";

// A key holding undefined is treated as absent, so a design that writes `assignee: undefined` is not penalised.
function defined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(defined);
  if (typeof value !== "object" || value === null || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).filter(([, field]) => field !== undefined));
}

// A solution may give these functions narrower parameter types than the tests need, such as
// accepting only an assigned ticket in close. The tests call them the way untyped code would.
type Untyped = (...args: unknown[]) => unknown;
const api = desk as unknown as Record<string, Untyped | (new (message?: string) => Error)>;
function fn(name: string): Untyped {
  const value = api[name];
  assert.equal(typeof value, "function", `${name} must be exported from src/index.ts`);
  return value as Untyped;
}
function errorClass(name: string): new (message?: string) => Error {
  const value = api[name];
  assert.equal(typeof value, "function", `${name} must be exported from src/index.ts`);
  return value as new (message?: string) => Error;
}

const assign = fn("assign");
const close = fn("close");
const TicketStateError = errorClass("TicketStateError");
const T1 = desk.ticketId("T-1");
const T3 = desk.ticketId("T-3");
const A7 = desk.agentId("A-7");
const A8 = desk.agentId("A-8");
const opened = new Date("2026-03-02T09:00:00Z");
const closedAt = new Date("2026-03-02T15:30:00Z");

function fresh(): unknown {
  return desk.openTicket(T1, "Printer on fire", opened);
}

test("TicketStateError is an Error", () => {
  assert.ok(new TicketStateError("x") instanceof Error);
});

test("assign gives an open ticket to an agent", () => {
  const before = fresh();
  const after = assign(before, A7);
  assert.deepEqual(defined(after), { id: T1, subject: "Printer on fire", openedAt: opened, status: "assigned", assignee: A7 });
  assert.deepEqual(defined(before), { id: T1, subject: "Printer on fire", openedAt: opened, status: "open" });
});

test("assign moves an assigned ticket to another agent", () => {
  const after = assign(assign(fresh(), A7), A8);
  assert.deepEqual(defined(after), { id: T1, subject: "Printer on fire", openedAt: opened, status: "assigned", assignee: A8 });
});

test("close keeps the assignee and records the outcome", () => {
  const assigned = assign(fresh(), A7);
  for (const resolution of ["fixed", "wont-fix"]) {
    assert.deepEqual(defined(close(assigned, { resolution }, closedAt)), {
      id: T1,
      subject: "Printer on fire",
      openedAt: opened,
      status: "closed",
      assignee: A7,
      closedAt,
      resolution,
    });
  }
  assert.deepEqual(defined(close(assigned, { resolution: "duplicate", duplicateOf: T3 }, closedAt)), {
    id: T1,
    subject: "Printer on fire",
    openedAt: opened,
    status: "closed",
    assignee: A7,
    closedAt,
    resolution: "duplicate",
    duplicateOf: T3,
  });
  assert.equal((assigned as { status: string }).status, "assigned");
});

test("only an assigned ticket can be closed, and a closed ticket cannot be assigned", () => {
  const closed = close(assign(fresh(), A7), { resolution: "fixed" }, closedAt);
  assert.throws(() => close(fresh(), { resolution: "fixed" }, closedAt), TicketStateError);
  assert.throws(() => close(closed, { resolution: "fixed" }, closedAt), TicketStateError);
  assert.throws(() => assign(closed, A8), TicketStateError);
});

test("describes every kind of ticket", () => {
  const describe = fn("describeTicket");
  const assigned = assign(desk.openTicket(desk.ticketId("T-12"), "Printer on fire", opened), A7);
  assert.equal(describe(desk.openTicket(desk.ticketId("T-12"), "Printer on fire", opened)), "T-12 open: Printer on fire");
  assert.equal(describe(assigned), "T-12 assigned to A-7: Printer on fire");
  assert.equal(describe(close(assigned, { resolution: "fixed" }, closedAt)), "T-12 closed by A-7 (fixed): Printer on fire");
  assert.equal(describe(close(assigned, { resolution: "wont-fix" }, closedAt)), "T-12 closed by A-7 (wont-fix): Printer on fire");
  assert.equal(
    describe(close(assigned, { resolution: "duplicate", duplicateOf: T3 }, closedAt)),
    "T-12 closed by A-7 (duplicate of T-3): Printer on fire"
  );
});

test("the daily report counts each status and the assigned tickets each agent holds", () => {
  const report = fn("dailyReport");
  const make = (n: number) => desk.openTicket(desk.ticketId(`T-${n}`), `Ticket ${n}`, opened);
  const tickets = [
    make(1),
    make(2),
    assign(make(3), A7),
    assign(make(4), A7),
    assign(make(5), A8),
    close(assign(make(6), A8), { resolution: "fixed" }, closedAt),
    close(assign(make(7), desk.agentId("A-9")), { resolution: "duplicate", duplicateOf: T3 }, closedAt),
  ];
  const result = report(tickets) as { open: number; assigned: number; closed: number; workload: Map<string, number> };
  assert.equal(result.open, 2);
  assert.equal(result.assigned, 3);
  assert.equal(result.closed, 2);
  assert.ok(result.workload instanceof Map);
  assert.deepEqual(new Map(result.workload), new Map([[A7, 2], [A8, 1]]));
});

test("the SLA clock stops when a ticket is closed", () => {
  const clockFor = fn("clockFor");
  const assigned = assign(fresh(), A7);
  assert.deepEqual(defined(clockFor(assigned)), { state: "running", startedAt: opened });
  const closed = close(assigned, { resolution: "fixed" }, closedAt);
  assert.deepEqual(defined(clockFor(closed)), { state: "stopped", startedAt: opened, stoppedAt: closedAt });
  const clock = clockFor(closed) as desk.SlaClock;
  assert.equal(desk.elapsedMs(clock, new Date("2026-03-09T00:00:00Z")), 6.5 * 60 * 60 * 1000);
});
