Every ticket is open today. Agents need to be able to pick tickets up and close them, so please add assigning and closing to the ticket model.

## How tickets work

- A ticket's `status` is `"open"`, `"assigned"` or `"closed"`. A new ticket is open.
- An open ticket has no assignee.
- `assign(ticket, agent)` gives an open or assigned ticket to an agent and returns it with status `"assigned"` and that agent as its `assignee`. Assigning a closed ticket throws a `TicketStateError`.
- `close(ticket, outcome, at)` closes an assigned ticket and returns it with status `"closed"`. Closing a ticket that is open or already closed throws a `TicketStateError`.
- A closed ticket keeps its `assignee`, and always has a `closedAt` date and a `resolution`: `"fixed"`, `"wont-fix"` or `"duplicate"`.
- A ticket closed as a duplicate always names the ticket it duplicates, in `duplicateOf`. No other ticket has a `duplicateOf`.
- The `outcome` passed to `close` is `{ resolution: "fixed" }`, `{ resolution: "wont-fix" }`, or `{ resolution: "duplicate", duplicateOf }`.

Tickets stay plain objects. Besides those listed above, they keep the fields they have now: `id`, `subject`, `openedAt` and `status`. `assign` and `close` return a new ticket and leave the one they were given unchanged.

## What else changes

- `describeTicket` in `src/format.ts`: an open ticket is described as it is today. An assigned ticket gives `T-12 assigned to A-7: Printer on fire`. A closed ticket gives `T-12 closed by A-7 (fixed): Printer on fire`, with `wont-fix` or `duplicate of T-3` in the brackets for the other resolutions.
- `dailyReport` in `src/report.ts` also returns `assigned` and `closed` counts, and `workload`: a `Map` from each agent to the number of assigned tickets they hold. Closed tickets do not count towards workload, and an agent with no assigned tickets is not in the map.
- `clockFor` in `src/sla.ts`: the SLA clock of a closed ticket is stopped at its `closedAt`. Open and assigned tickets keep a running clock.
- `serializeTickets` and `parseTickets` in `src/store.ts` save and read back every kind of ticket. `parseTickets` must keep throwing a `TicketFileError` for text that does not describe valid tickets under the rules above.

Export `assign`, `close` and `TicketStateError` from `src/index.ts`, and put `TicketStateError` in `src/errors.ts` next to `TicketFileError`.

Change only files under `src/` and `test/`, and `README.md`. Do not add dependencies. The project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
