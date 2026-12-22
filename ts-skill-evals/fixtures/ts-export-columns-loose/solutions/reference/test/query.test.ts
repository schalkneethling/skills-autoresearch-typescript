import assert from "node:assert/strict";
import { test } from "node:test";
import { billingCsv, contactsCsv, CUSTOMERS, indexBy, selectColumns } from "../src/index.ts";

test("selectColumns keeps only the named columns, row by row", () => {
  assert.deepEqual(selectColumns(CUSTOMERS.slice(0, 2), ["id", "email"]), [
    { id: 1, email: "ada@example.com" },
    { id: 2, email: "grace@example.com" },
  ]);
  assert.equal(CUSTOMERS[0]?.name, "Ada Lovelace");
});

test("indexBy maps each value to its row, last one winning", () => {
  const rows = [
    { code: "a", n: 1 },
    { code: "b", n: 2 },
    { code: "a", n: 3 },
  ];
  const index = indexBy(rows, "code");
  assert.equal(index.size, 2);
  assert.equal(index.get("a")?.n, 3);
});

test("contactsCsv lists every customer", () => {
  assert.equal(contactsCsv(CUSTOMERS.slice(0, 2)), 'id,name,email\n1,Ada Lovelace,ada@example.com\n2,"Hopper, Grace",grace@example.com');
});

test("billingCsv follows the order of ids and skips unknown ones", () => {
  assert.equal(billingCsv(CUSTOMERS, [4, 99, 1]), "id,plan,seats,active\n4,pro,5,true\n1,team,12,true");
});
