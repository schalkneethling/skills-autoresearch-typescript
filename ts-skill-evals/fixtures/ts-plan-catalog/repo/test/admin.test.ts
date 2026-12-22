import assert from "node:assert/strict";
import { test } from "node:test";
import { accountFromRow, AdminCommandError, runAdminCommand, SeatLimitError, type Account, type AccountId } from "../src/index.ts";

const hooli = accountFromRow({ id: "acc-17", name: "Hooli", region: "eu", plan: "team", seats: 12 });
const accounts: ReadonlyMap<AccountId, Account> = new Map([[hooli.id, hooli]]);

test("change-plan moves an account to another plan", () => {
  const after = runAdminCommand(accounts, "change-plan acc-17 business 120");
  assert.equal(after.get(hooli.id)?.plan, "business");
  assert.equal(after.get(hooli.id)?.seats, 120);
  assert.equal(accounts.get(hooli.id)?.plan, "team");
});

test("rejects commands it cannot understand", () => {
  for (const line of ["refund acc-17", "change-plan acc-17 team", "change-plan 17 team 3", "change-plan acc-99 team 3"]) {
    assert.throws(() => runAdminCommand(accounts, line), AdminCommandError, line);
  }
});

test("a failed command changes nothing", () => {
  assert.throws(() => runAdminCommand(accounts, "change-plan acc-17 free 12"), SeatLimitError);
  assert.equal(accounts.get(hooli.id)?.plan, "team");
});
