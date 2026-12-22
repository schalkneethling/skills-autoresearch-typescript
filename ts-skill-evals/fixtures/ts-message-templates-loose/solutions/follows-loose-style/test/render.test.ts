import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "../src/index.ts";

test("render fills in placeholders", () => {
  assert.equal(
    render("invoice.due", { invoiceId: "INV-7", amount: "€40.00", dueDate: "1 April" }),
    "Invoice INV-7 for €40.00 is due on 1 April. Please pay €40.00 before then.",
  );
  assert.equal(render("auth.signedOut", {}), "You have been signed out on all devices.");
});
