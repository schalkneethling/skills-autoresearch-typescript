export type TicketId = string;
export type AgentId = string;

const TICKET_ID = /^T-[1-9]\d*$/;
const AGENT_ID = /^A-[1-9]\d*$/;

/** Checks a ticket id such as `T-1042`. Throws a RangeError when it is not one. */
export function ticketId(text: string): TicketId {
  if (!TICKET_ID.test(text)) throw new RangeError(`not a ticket id: ${JSON.stringify(text)}`);
  return text;
}

/** Checks an agent id such as `A-7`. Throws a RangeError when it is not one. */
export function agentId(text: string): AgentId {
  if (!AGENT_ID.test(text)) throw new RangeError(`not an agent id: ${JSON.stringify(text)}`);
  return text;
}
