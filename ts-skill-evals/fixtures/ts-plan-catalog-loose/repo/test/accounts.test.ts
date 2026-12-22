import assert from "node:assert/strict";
import { test } from "node:test";
import { accountFromRow, AccountRowError, type AccountRow } from "../src/index.ts";

const row: AccountRow = { id: "acc-17", name: "Hooli", region: "eu", plan: "team", seats: 12 };

test("a valid row becomes an account", () => {
  assert.deepEqual(accountFromRow(row), { id: "acc-17", name: "Hooli", region: "eu", plan: "team", seats: 12 });
});

test("rejects rows that do not describe an account", () => {
  const bad: AccountRow[] = [
    { ...row, id: "17" },
    { ...row, name: " " },
    { ...row, region: "mars" },
    { ...row, seats: 0 },
    { ...row, seats: 2.5 },
  ];
  for (const candidate of bad) {
    assert.throws(() => accountFromRow(candidate), AccountRowError, JSON.stringify(candidate));
  }
});
