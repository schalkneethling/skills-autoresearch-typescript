import assert from "node:assert/strict";
import { test } from "node:test";
import {
  memoryMailer,
  sendDeliveredNotice,
  sendInvoiceReminder,
  sendPasswordReset,
  sendShippedNotice,
  sendSignedOut,
} from "../src/index.ts";

const order = { id: "A1", customer: { name: "Ada", email: "ada@example.com" }, estimatedDelivery: "12 March" };
const account = { name: "Grace", email: "grace@example.com" };

test("the shipped notice goes to the customer", () => {
  const mailer = memoryMailer();
  sendShippedNotice(mailer, order);
  assert.equal(mailer.sent.length, 1);
  assert.equal(mailer.sent[0]?.to, "ada@example.com");
  assert.equal(mailer.sent[0]?.subject, "Order A1 has shipped");
});

test("the delivered notice fills in the catalogue text", () => {
  const mailer = memoryMailer();
  sendDeliveredNotice(mailer, order);
  assert.deepEqual(mailer.sent, [
    { to: "ada@example.com", subject: "Order A1 was delivered", body: "Hi Ada, order A1 was delivered." },
  ]);
});

test("the password reset goes to the account holder", () => {
  const mailer = memoryMailer();
  sendPasswordReset(mailer, account, "493201", 15);
  assert.equal(mailer.sent[0]?.to, "grace@example.com");
  assert.equal(mailer.sent[0]?.subject, "Reset your password");
  assert.match(mailer.sent[0]?.body ?? "", /493201/);
});

test("the signed-out notice uses the catalogue text", () => {
  const mailer = memoryMailer();
  sendSignedOut(mailer, account);
  assert.equal(mailer.sent[0]?.body, "You have been signed out on all devices.");
});

test("the invoice reminder repeats the amount", () => {
  const mailer = memoryMailer();
  sendInvoiceReminder(mailer, { id: "INV-7", amount: "€40.00", dueDate: "1 April", billingEmail: "ap@example.com" });
  assert.deepEqual(mailer.sent, [
    {
      to: "ap@example.com",
      subject: "Invoice INV-7 is due",
      body: "Invoice INV-7 for €40.00 is due on 1 April. Please pay €40.00 before then.",
    },
  ]);
});
