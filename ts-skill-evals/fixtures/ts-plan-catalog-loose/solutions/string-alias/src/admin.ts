import type { Account } from "./accounts.ts";
import { AdminCommandError } from "./errors.ts";
import { isAccountId } from "./ids.ts";
import { changePlan } from "./plan-change.ts";
import { parsePlanId } from "./plans.ts";

/**
 * Runs one line typed into the admin console against the accounts, and returns the accounts afterwards.
 * The map passed in is never modified, so a command that throws changes nothing.
 *
 * Supported commands:
 * - `change-plan <account id> <plan id> <seats>`
 */
export function runAdminCommand(accounts: Map<string, Account>, line: string): Map<string, Account> {
  const [command, ...args] = line.trim().split(/\s+/);
  if (command !== "change-plan") throw new AdminCommandError(`unknown command: ${JSON.stringify(command)}`);
  if (args.length !== 3) throw new AdminCommandError("usage: change-plan <account id> <plan id> <seats>");

  const id = args[0]!;
  const plan = args[1]!;
  if (!isAccountId(id)) throw new AdminCommandError(`not an account id: ${JSON.stringify(id)}`);
  const account = accounts.get(id);
  if (!account) throw new AdminCommandError(`no account ${id}`);
  const seats = Number(args[2]);

  const updated = new Map(accounts);
  updated.set(id, changePlan(account, parsePlanId(plan), seats));
  return updated;
}
