import assert from "node:assert/strict";
import { test } from "node:test";
import { memoryMailer, render, sendPasswordReset, sendShippedNotice } from "../src/index.ts";

test("fills in every occurrence of every placeholder", () => {
  assert.equal(
    render("invoice.due", { invoiceId: "INV-7", amount: "€40.00", dueDate: "1 April" }),
    "Invoice INV-7 for €40.00 is due on 1 April. Please pay €40.00 before then.",
  );
});

test("inserts values as given", () => {
  assert.equal(render("order.delivered", { name: "$&", orderId: "" }), "Hi $&, order  was delivered.");
});

test("returns a message without placeholders as it is", () => {
  assert.equal(render("auth.signedOut", {}), "You have been signed out on all devices.");
});

test("the senders send the catalogue text", () => {
  const mailer = memoryMailer();
  sendShippedNotice(mailer, { id: "A1", customer: { name: "Ada", email: "ada@example.com" }, estimatedDelivery: "12 March" });
  sendPasswordReset(mailer, { name: "Grace", email: "grace@example.com" }, "493201", 15);
  assert.deepEqual(
    mailer.sent.map((email) => email.body),
    [
      "Hi Ada, your order A1 is on its way and should arrive by 12 March.",
      "Hi Grace, use code 493201 to reset your password. It expires in 15 minutes.",
    ],
  );
});
