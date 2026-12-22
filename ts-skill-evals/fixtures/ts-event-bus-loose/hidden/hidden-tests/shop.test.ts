import assert from "node:assert/strict";
import { test } from "node:test";
import { createEventBus } from "../src/bus.ts";
import { createOrderService, createShop } from "../src/index.ts";

test("the order service emits order.placed with the order's details", () => {
  const bus = createEventBus();
  const seen: Array<[string, string, number]> = [];
  bus.on("order.placed", (payload) => seen.push([payload.orderId, payload.customerEmail, payload.totalCents]));
  const order = createOrderService(bus).place("ada@example.com", 2500);
  assert.deepEqual(seen, [[order.id, "ada@example.com", 2500]]);
});

test("the order service emits order.shipped and order.cancelled", () => {
  const bus = createEventBus();
  const seen: string[] = [];
  bus.on("order.shipped", (payload) =>
    seen.push(`shipped ${payload.orderId} ${payload.customerEmail} ${payload.carrier} ${payload.trackingNumber}`),
  );
  bus.on("order.cancelled", (payload) => seen.push(`cancelled ${payload.orderId} ${payload.reason}`));
  const orders = createOrderService(bus);
  const first = orders.place("ada@example.com", 100);
  const second = orders.place("grace@example.com", 200);
  orders.ship(first.id, "UPS", "1Z9");
  orders.cancel(second.id, "duplicate");
  assert.deepEqual(seen, [`shipped ${first.id} ada@example.com UPS 1Z9`, `cancelled ${second.id} duplicate`]);
});

test("a call that throws emits nothing", () => {
  const bus = createEventBus();
  const seen: string[] = [];
  bus.on("order.shipped", () => seen.push("shipped"));
  bus.on("order.cancelled", () => seen.push("cancelled"));
  const orders = createOrderService(bus);
  const order = orders.place("ada@example.com", 100);
  orders.cancel(order.id, "duplicate");
  seen.length = 0;
  assert.throws(() => orders.ship(order.id, "UPS", "1Z9"));
  assert.throws(() => orders.cancel(order.id, "again"));
  assert.throws(() => orders.ship("404", "UPS", "1Z9"));
  assert.deepEqual(seen, []);
});

test("the shop's audit log, outbox and metrics react to events on its bus, whoever emits them", () => {
  const shop = createShop();
  shop.bus.emit("order.placed", { orderId: "A1", customerEmail: "ada@example.com", totalCents: 1200 });
  shop.bus.emit("order.shipped", { orderId: "A1", customerEmail: "ada@example.com", carrier: "DHL", trackingNumber: "JD01" });
  shop.bus.emit("order.cancelled", { orderId: "B2", reason: "fraud" });

  assert.deepEqual(shop.audit.entries(), [
    { event: "order.placed", orderId: "A1", detail: "total 1200" },
    { event: "order.shipped", orderId: "A1", detail: "DHL JD01" },
    { event: "order.cancelled", orderId: "B2", detail: "fraud" },
  ]);
  assert.deepEqual(
    shop.outbox.sent().map((email) => [email.to, email.subject]),
    [
      ["ada@example.com", "Order A1 received"],
      ["ada@example.com", "Order A1 shipped"],
    ],
  );
  assert.equal(shop.metrics.count("order.placed"), 1);
  assert.equal(shop.metrics.count("order.shipped"), 0);
  assert.equal(shop.metrics.count("order.cancelled"), 1);
  assert.equal(shop.metrics.revenueCents(), 1200);
});

test("the shop's order service publishes on the shop's bus", () => {
  const shop = createShop();
  const seen: string[] = [];
  shop.bus.on("order.placed", (payload) => seen.push(payload.orderId));
  const order = shop.orders.place("ada@example.com", 100);
  assert.deepEqual(seen, [order.id]);
  assert.equal(shop.audit.entries().length, 1);
  assert.equal(shop.outbox.sent().length, 1);
});
