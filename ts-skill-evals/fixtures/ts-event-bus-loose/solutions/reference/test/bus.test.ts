import assert from "node:assert/strict";
import { test } from "node:test";
import { createEventBus, createOrderService } from "../src/index.ts";

test("calls the listeners of the emitted event, in order, with the payload", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  bus.on("order.cancelled", (payload) => calls.push(`a ${payload.reason}`));
  bus.once("order.cancelled", (payload) => calls.push(`b ${payload.reason}`));
  bus.on("order.cancelled", (payload) => calls.push(`c ${payload.reason}`));
  bus.on("order.placed", () => calls.push("placed"));

  bus.emit("order.cancelled", { orderId: "1", reason: "x" });
  bus.emit("order.cancelled", { orderId: "1", reason: "y" });
  assert.deepEqual(calls, ["a x", "b x", "c x", "a y", "c y"]);
});

test("the returned function removes only its own listener", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  const off = bus.on("order.cancelled", () => calls.push("a"));
  bus.on("order.cancelled", () => calls.push("b"));
  off();
  off();
  bus.emit("order.cancelled", { orderId: "1", reason: "x" });
  assert.deepEqual(calls, ["b"]);
});

test("the order service emits one event for each change", () => {
  const bus = createEventBus();
  const seen: string[] = [];
  bus.on("order.placed", (payload) => seen.push(`placed ${payload.orderId} ${payload.totalCents}`));
  bus.on("order.shipped", (payload) => seen.push(`shipped ${payload.orderId} ${payload.trackingNumber}`));
  const orders = createOrderService(bus);
  const order = orders.place("ada@example.com", 100);
  orders.ship(order.id, "UPS", "1Z");
  assert.throws(() => orders.ship(order.id, "UPS", "1Z"));
  assert.deepEqual(seen, [`placed ${order.id} 100`, `shipped ${order.id} 1Z`]);
});
