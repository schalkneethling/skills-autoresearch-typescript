import type { Account } from "./accounts.ts";
import { AdminCommandError } from "./errors.ts";
import { isAccountId, type AccountId } from "./ids.ts";
import { changePlan } from "./plan-change.ts";
import { parsePlanId } from "./plans.ts";

/**
 * Runs one line typed into the admin console against the accounts, and returns the accounts afterwards.
 * The map passed in is never modified, so a command that throws changes nothing.
 *
 * Supported commands:
 * - `change-plan <account id> <plan id> <seats>`
 */
export function runAdminCommand(
  accounts: ReadonlyMap<AccountId, Account>,
  line: string
): ReadonlyMap<AccountId, Account> {
  const [command, ...args] = line.trim().split(/\s+/);
  if (command !== "change-plan") throw new AdminCommandError(`unknown command: ${JSON.stringify(command)}`);

  const [id, plan, seatsText] = args;
  if (id === undefined || plan === undefined || seatsText === undefined || args.length !== 3) {
    throw new AdminCommandError("usage: change-plan <account id> <plan id> <seats>");
  }
  if (!isAccountId(id)) throw new AdminCommandError(`not an account id: ${JSON.stringify(id)}`);
  const account = accounts.get(id);
  if (account === undefined) throw new AdminCommandError(`no account ${id}`);
  const seats = Number(seatsText);

  const updated = new Map(accounts);
  updated.set(id, changePlan(account, parsePlanId(plan), seats));
  return updated;
}
