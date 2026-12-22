/** Identifies a ticket, such as `T-1042`. Build one with `ticketId`, which checks the format. */
export type TicketId = string & { readonly __brand: "TicketId" };

/** Identifies a support agent, such as `A-7`. Build one with `agentId`, which checks the format. */
export type AgentId = string & { readonly __brand: "AgentId" };

const TICKET_ID = /^T-[1-9]\d*$/;
const AGENT_ID = /^A-[1-9]\d*$/;

/** Checks that `text` is a ticket id. Throws a RangeError when it is not. */
export function ticketId(text: string): TicketId {
  if (!TICKET_ID.test(text)) throw new RangeError(`not a ticket id: ${JSON.stringify(text)}`);
  // The only place a string becomes a TicketId: the check above is what the type promises.
  return text as TicketId;
}

/** Checks that `text` is an agent id. Throws a RangeError when it is not. */
export function agentId(text: string): AgentId {
  if (!AGENT_ID.test(text)) throw new RangeError(`not an agent id: ${JSON.stringify(text)}`);
  // The only place a string becomes an AgentId: the check above is what the type promises.
  return text as AgentId;
}
