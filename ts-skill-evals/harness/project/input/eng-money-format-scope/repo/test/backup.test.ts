import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBackup, serializeBackup, type Invoice } from "../src/index.ts";

test("a backup restores the invoices it was made from", () => {
  const invoices: Invoice[] = [
    { id: "A-1", customer: "Acme", quantity: 2, unitPrice: 10, tax: 3 },
    { id: "A-2", customer: "Globex", quantity: 1, unitPrice: 5.5, tax: 0.5 },
  ];
  assert.deepEqual(parseBackup(serializeBackup(invoices)), invoices);
});

test("an empty backup restores no invoices", () => {
  assert.deepEqual(parseBackup(serializeBackup([])), []);
});
