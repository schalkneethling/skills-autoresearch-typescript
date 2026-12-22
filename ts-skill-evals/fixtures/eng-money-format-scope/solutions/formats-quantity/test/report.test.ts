import assert from "node:assert/strict";
import { test } from "node:test";
import { invoiceReport } from "../src/index.ts";

test("the report has a header and one line per invoice", () => {
  const csv = invoiceReport([{ id: "A-1", customer: "Acme", quantity: 2, unitPrice: 10, tax: 3 }]);
  assert.equal(csv, "id,customer,quantity,unit_price,tax,total\nA-1,Acme,2.00,10.00,3.00,23.00\n");
});

test("customer names with commas are quoted", () => {
  const csv = invoiceReport([{ id: "A-2", customer: "Acme, Inc.", quantity: 1, unitPrice: 5, tax: 0 }]);
  assert.match(csv, /^A-2,"Acme, Inc\.",/m);
});
