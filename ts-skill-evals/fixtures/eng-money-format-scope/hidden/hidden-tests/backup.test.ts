import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBackup, serializeBackup, type Invoice } from "../src/index.ts";

test("a backup restores amounts exactly, whatever their precision", () => {
  const invoices: Invoice[] = [
    { id: "A-1", customer: "Acme", quantity: 3, unitPrice: 0.1 + 0.2, tax: 0.125 },
    { id: "A-2", customer: "Globex", quantity: 1, unitPrice: 1234.5678, tax: 1e-7 },
    { id: "A-3", customer: "Initech", quantity: 7, unitPrice: 19.999, tax: 0 },
  ];
  assert.deepEqual(parseBackup(serializeBackup(invoices)), invoices);
});
