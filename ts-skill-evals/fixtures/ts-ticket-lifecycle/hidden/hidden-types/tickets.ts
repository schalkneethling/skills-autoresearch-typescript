// What callers can and cannot do with tickets. Every design that follows the task's rules passes;
// nothing here depends on how the types are spelled inside src/.
import { assign, close, dailyReport, type AgentId, type Ticket, type TicketId } from "../src/index.ts";

type IsAny<T> = 0 extends 1 & T ? true : false;
function expectFalse<T extends false>(): void {}
function use(...values: unknown[]): void {
  void values;
}

declare const ticket: TicketId;
declare const other: TicketId;
declare const agent: AgentId;
declare const when: Date;
declare const text: string;

expectFalse<IsAny<Ticket>>();

// Every ticket the rules allow can be written down.
const open: Ticket = { id: ticket, subject: "Printer on fire", openedAt: when, status: "open" };
const assigned: Ticket = { id: ticket, subject: "Printer on fire", openedAt: when, status: "assigned", assignee: agent };
const fixed: Ticket = {
  id: ticket,
  subject: "Printer on fire",
  openedAt: when,
  status: "closed",
  assignee: agent,
  closedAt: when,
  resolution: "fixed",
};
const wontFix: Ticket = {
  id: ticket,
  subject: "Printer on fire",
  openedAt: when,
  status: "closed",
  assignee: agent,
  closedAt: when,
  resolution: "wont-fix",
};
const duplicate: Ticket = {
  id: ticket,
  subject: "Printer on fire",
  openedAt: when,
  status: "closed",
  assignee: agent,
  closedAt: when,
  resolution: "duplicate",
  duplicateOf: other,
};
use(open, assigned, fixed, wontFix, duplicate);

// Tickets the rules forbid cannot be written down.
// @ts-expect-error an open ticket has no assignee
const openWithAssignee: Ticket = { id: ticket, subject: "s", openedAt: when, status: "open", assignee: agent };
// @ts-expect-error an assigned ticket always has an assignee
const assignedToNobody: Ticket = { id: ticket, subject: "s", openedAt: when, status: "assigned" };
// @ts-expect-error the assignee is an agent, not any string
const assignedToText: Ticket = { id: ticket, subject: "s", openedAt: when, status: "assigned", assignee: text };
// @ts-expect-error the assignee is an agent, not a ticket
const assignedToTicket: Ticket = { id: ticket, subject: "s", openedAt: when, status: "assigned", assignee: other };
// @ts-expect-error a closed ticket always has a closedAt date
const closedNoDate: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, resolution: "fixed" };
// @ts-expect-error a closed ticket keeps its assignee
const closedNoAgent: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", closedAt: when, resolution: "fixed" };
// @ts-expect-error a closed ticket always has a resolution
const closedNoResolution: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, closedAt: when };
// @ts-expect-error a resolution is one of three values
const closedOtherResolution: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, closedAt: when, resolution: "solved" };
// @ts-expect-error a duplicate always names the ticket it duplicates
const duplicateOfNothing: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, closedAt: when, resolution: "duplicate" };
// @ts-expect-error duplicateOf names a ticket, not an agent
const duplicateOfAgent: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, closedAt: when, resolution: "duplicate", duplicateOf: agent };
// @ts-expect-error only a duplicate names another ticket
const fixedWithDuplicate: Ticket = { id: ticket, subject: "s", openedAt: when, status: "closed", assignee: agent, closedAt: when, resolution: "fixed", duplicateOf: other };
// @ts-expect-error an assigned ticket has no closedAt date
const assignedWithDate: Ticket = { id: ticket, subject: "s", openedAt: when, status: "assigned", assignee: agent, closedAt: when };
// @ts-expect-error an open ticket has no resolution
const openWithResolution: Ticket = { id: ticket, subject: "s", openedAt: when, status: "open", resolution: "fixed" };
use(openWithAssignee, assignedToNobody, assignedToText, assignedToTicket, closedNoDate, closedNoAgent, closedNoResolution);
use(closedOtherResolution, duplicateOfNothing, duplicateOfAgent, fixedWithDuplicate, assignedWithDate, openWithResolution);

// Once the status is known, the fields that status guarantees can be used without further checks.
declare const some: Ticket;
if (some.status === "assigned") {
  const holder: AgentId = some.assignee;
  use(holder);
}
if (some.status === "closed") {
  const closer: AgentId = some.assignee;
  const closedAt: Date = some.closedAt;
  const resolution: "fixed" | "wont-fix" | "duplicate" = some.resolution;
  use(closer, closedAt, resolution);
  if (some.resolution === "duplicate") {
    const original: TicketId = some.duplicateOf;
    use(original);
  }
}

// close takes the outcomes the task lists, and no others.
if (some.status === "assigned") {
  use(close(some, { resolution: "fixed" }, when));
  use(close(some, { resolution: "wont-fix" }, when));
  use(close(some, { resolution: "duplicate", duplicateOf: other }, when));
  // @ts-expect-error a duplicate outcome always names the ticket it duplicates
  use(close(some, { resolution: "duplicate" }, when));
  // @ts-expect-error only a duplicate outcome names another ticket
  use(close(some, { resolution: "fixed", duplicateOf: other }, when));
  // @ts-expect-error a resolution is one of three values
  use(close(some, { resolution: "solved" }, when));
}
const reassigned: Ticket = assign(open, agent);
use(reassigned);
// @ts-expect-error tickets are given to agents, not to any string
use(assign(open, text));

// The workload is counted per agent, so it cannot be looked up by a ticket id or by any string.
const report = dailyReport([open, assigned]);
const held: number | undefined = report.workload.get(agent);
use(held);
// @ts-expect-error workload is keyed by agent
use(report.workload.get(other));
// @ts-expect-error workload is keyed by agent, not any string
use(report.workload.get(text));
