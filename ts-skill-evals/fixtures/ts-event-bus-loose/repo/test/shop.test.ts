import assert from "node:assert/strict";
import { test } from "node:test";
import { createShop } from "../src/index.ts";

test("placing an order records it, emails the customer and counts the revenue", () => {
  const shop = createShop();
  const order = shop.orders.place("ada@example.com", 2500);

  assert.equal(order.status, "placed");
  assert.deepEqual(shop.audit.entries(), [{ event: "order.placed", orderId: order.id, detail: "total 2500" }]);
  assert.deepEqual(
    shop.outbox.sent().map((email) => [email.to, email.subject]),
    [["ada@example.com", `Order ${order.id} received`]],
  );
  assert.equal(shop.metrics.count("order.placed"), 1);
  assert.equal(shop.metrics.revenueCents(), 2500);
});

test("shipping an order records it and emails the tracking number", () => {
  const shop = createShop();
  const order = shop.orders.place("ada@example.com", 2500);
  shop.orders.ship(order.id, "UPS", "1Z999");

  assert.equal(shop.orders.get(order.id)?.status, "shipped");
  assert.deepEqual(shop.audit.entries()[1], { event: "order.shipped", orderId: order.id, detail: "UPS 1Z999" });
  const email = shop.outbox.sent()[1];
  assert.equal(email?.subject, `Order ${order.id} shipped`);
  assert.match(email?.body ?? "", /1Z999/);
});

test("cancelling an order records the reason and counts it, without an email", () => {
  const shop = createShop();
  const order = shop.orders.place("grace@example.com", 900);
  shop.orders.cancel(order.id, "changed my mind");

  assert.deepEqual(shop.audit.entries()[1], {
    event: "order.cancelled",
    orderId: order.id,
    detail: "changed my mind",
  });
  assert.equal(shop.outbox.sent().length, 1);
  assert.equal(shop.metrics.count("order.cancelled"), 1);
});

test("an order that is not placed cannot be shipped or cancelled, and nothing is recorded", () => {
  const shop = createShop();
  const order = shop.orders.place("ada@example.com", 2500);
  shop.orders.cancel(order.id, "duplicate");

  assert.throws(() => shop.orders.ship(order.id, "UPS", "1Z999"), /cannot ship/);
  assert.throws(() => shop.orders.cancel(order.id, "again"), /cannot cancel/);
  assert.throws(() => shop.orders.ship("404", "UPS", "1Z999"), /no such order/);
  assert.equal(shop.audit.entries().length, 2);
  assert.equal(shop.outbox.sent().length, 1);
});

test("each shop starts empty", () => {
  createShop().orders.place("ada@example.com", 100);
  const shop = createShop();
  assert.equal(shop.audit.entries().length, 0);
  assert.equal(shop.metrics.count("order.placed"), 0);
});
