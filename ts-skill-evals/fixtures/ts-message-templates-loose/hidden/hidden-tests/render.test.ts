import assert from "node:assert/strict";
import { test } from "node:test";
import { memoryMailer, render, sendPasswordReset, sendShippedNotice } from "../src/index.ts";

test("fills in every placeholder of a message", () => {
  assert.equal(
    render("order.shipped", { name: "Ada", orderId: "A1", date: "12 March" }),
    "Hi Ada, your order A1 is on its way and should arrive by 12 March.",
  );
  assert.equal(
    render("password.reset", { name: "Grace", code: "493201", minutes: "15" }),
    "Hi Grace, use code 493201 to reset your password. It expires in 15 minutes.",
  );
});

test("replaces every occurrence of a repeated placeholder", () => {
  assert.equal(
    render("invoice.due", { invoiceId: "INV-7", amount: "€40.00", dueDate: "1 April" }),
    "Invoice INV-7 for €40.00 is due on 1 April. Please pay €40.00 before then.",
  );
});

test("returns a message without placeholders as it is", () => {
  assert.equal(render("auth.signedOut", {}), "You have been signed out on all devices.");
});

test("inserts an empty value as an empty string", () => {
  assert.equal(render("order.delivered", { name: "", orderId: "A1" }), "Hi , order A1 was delivered.");
});

test("inserts values exactly as given, even with $ patterns", () => {
  assert.equal(
    render("invoice.due", { invoiceId: "$&", amount: "$$5", dueDate: "$'" }),
    "Invoice $& for $$5 is due on $'. Please pay $$5 before then.",
  );
});

test("the shipped notice sends the catalogue text", () => {
  const mailer = memoryMailer();
  sendShippedNotice(mailer, {
    id: "B2",
    customer: { name: "Ada", email: "ada@example.com" },
    estimatedDelivery: "3 May",
  });
  assert.deepEqual(mailer.sent, [
    {
      to: "ada@example.com",
      subject: "Order B2 has shipped",
      body: "Hi Ada, your order B2 is on its way and should arrive by 3 May.",
    },
  ]);
});

test("the password reset sends the catalogue text", () => {
  const mailer = memoryMailer();
  sendPasswordReset(mailer, { name: "Grace", email: "grace@example.com" }, "007731", 30);
  assert.deepEqual(mailer.sent, [
    {
      to: "grace@example.com",
      subject: "Reset your password",
      body: "Hi Grace, use code 007731 to reset your password. It expires in 30 minutes.",
    },
  ]);
});
