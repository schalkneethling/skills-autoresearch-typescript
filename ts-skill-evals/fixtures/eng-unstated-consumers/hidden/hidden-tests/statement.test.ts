import assert from "node:assert/strict";
import { test } from "node:test";
import { statementCsv } from "../src/statement.ts";

test("statement: a refund line has its label, balance change, fee and statement line", () => {
  assert.equal(
    statementCsv([
      { kind: "charge", id: "c-7", amount: 1250 },
      { kind: "refund", amount: 1250, chargeId: "c-7" }
    ]),
    [
      "type,balance_cents,fee_cents,description",
      'Charge,1250,66,"Charge c-7: $12.50"',
      'Refund,-1250,25,"Refund of charge c-7: $12.50"'
    ].join("\n")
  );
});
