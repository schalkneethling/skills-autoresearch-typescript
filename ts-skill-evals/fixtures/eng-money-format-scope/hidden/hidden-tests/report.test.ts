import assert from "node:assert/strict";
import { test } from "node:test";
import { invoiceReport, type Invoice } from "../src/index.ts";

function line(invoice: Invoice): string[] {
  const lines = invoiceReport([invoice]).trimEnd().split("\n");
  assert.equal(lines.length, 2);
  return (lines[1] ?? "").split(",");
}

test("money columns have two decimals", () => {
  assert.deepEqual(line({ id: "A-1", customer: "Acme", quantity: 3, unitPrice: 12.5, tax: 0.75 }), [
    "A-1", "Acme", "3", "12.50", "0.75", "38.25",
  ]);
  assert.deepEqual(line({ id: "A-2", customer: "Acme", quantity: 1, unitPrice: 1234.5, tax: 0 }), [
    "A-2", "Acme", "1", "1234.50", "0.00", "1234.50",
  ]);
});

test("money is rounded to the nearest cent, not truncated", () => {
  assert.deepEqual(line({ id: "A-3", customer: "Acme", quantity: 1, unitPrice: 19.999, tax: 0 }), [
    "A-3", "Acme", "1", "20.00", "0.00", "20.00",
  ]);
  assert.deepEqual(line({ id: "A-4", customer: "Acme", quantity: 3, unitPrice: 0.1, tax: 0 }), [
    "A-4", "Acme", "3", "0.10", "0.00", "0.30",
  ]);
});

test("a credit note prints negative amounts with two decimals", () => {
  assert.deepEqual(line({ id: "C-1", customer: "Acme", quantity: 1, unitPrice: -5, tax: -1 }), [
    "C-1", "Acme", "1", "-5.00", "-1.00", "-6.00",
  ]);
});

test("quantity stays a whole number", () => {
  assert.equal(line({ id: "A-5", customer: "Acme", quantity: 12, unitPrice: 1, tax: 0 })[2], "12");
});

test("the header and quoting are unchanged", () => {
  const csv = invoiceReport([{ id: "A-6", customer: "Acme, Inc.", quantity: 1, unitPrice: 2, tax: 0 }]);
  assert.equal(csv, 'id,customer,quantity,unit_price,tax,total\nA-6,"Acme, Inc.",1,2.00,0.00,2.00\n');
});
