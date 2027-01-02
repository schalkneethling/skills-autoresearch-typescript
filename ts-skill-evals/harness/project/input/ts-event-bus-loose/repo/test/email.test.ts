import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCents, renderEmail } from "../src/index.ts";

test("formats cents as dollars", () => {
  assert.equal(formatCents(1250), "$12.50");
  assert.equal(formatCents(5), "$0.05");
});

test("renders the order emails", () => {
  assert.equal(renderEmail("order.placed", { orderId: "7", totalCents: 999 }).subject, "Order 7 received");
  assert.match(renderEmail("order.placed", { orderId: "7", totalCents: 999 }).body, /\$9\.99/);
  assert.equal(
    renderEmail("order.shipped", { orderId: "7", carrier: "UPS", trackingNumber: "1Z9" }).body,
    "Your order is on its way with UPS. Tracking number: 1Z9.",
  );
  assert.throws(() => renderEmail("order.lost", {}), /unknown email template/);
});
