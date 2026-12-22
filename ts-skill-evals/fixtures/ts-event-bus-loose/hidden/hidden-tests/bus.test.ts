import assert from "node:assert/strict";
import { test } from "node:test";
import { createEventBus } from "../src/bus.ts";

const cancelled = (reason: string) => ({ orderId: "1", reason });

test("emit calls the event's listeners with the payload", () => {
  const bus = createEventBus();
  const received: unknown[] = [];
  bus.on("order.cancelled", (payload) => received.push(payload));
  const payload = cancelled("duplicate");
  bus.emit("order.cancelled", payload);
  assert.equal(received.length, 1);
  assert.equal(received[0], payload);
});

test("emit calls listeners in the order they were registered, and only that event's", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  bus.on("order.cancelled", () => calls.push("a"));
  bus.on("order.placed", () => calls.push("placed"));
  bus.on("order.cancelled", () => calls.push("b"));
  bus.on("order.cancelled", () => calls.push("c"));
  bus.emit("order.cancelled", cancelled("x"));
  assert.deepEqual(calls, ["a", "b", "c"]);
});

test("emit with no listeners does nothing", () => {
  const bus = createEventBus();
  bus.emit("order.cancelled", cancelled("x"));
  bus.on("order.placed", () => assert.fail("wrong event"));
  bus.emit("order.cancelled", cancelled("x"));
});

test("the returned function removes only its own listener, and is safe to call twice", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  bus.on("order.cancelled", () => calls.push("a"));
  const offB = bus.on("order.cancelled", () => calls.push("b"));
  bus.on("order.cancelled", () => calls.push("c"));
  offB();
  offB();
  bus.emit("order.cancelled", cancelled("x"));
  assert.deepEqual(calls, ["a", "c"]);
});

test("once runs its listener on the next emit only, in registration order", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  bus.on("order.cancelled", (payload) => calls.push(`a ${payload.reason}`));
  bus.once("order.cancelled", (payload) => calls.push(`once ${payload.reason}`));
  bus.on("order.cancelled", (payload) => calls.push(`c ${payload.reason}`));
  bus.emit("order.cancelled", cancelled("1"));
  bus.emit("order.cancelled", cancelled("2"));
  assert.deepEqual(calls, ["a 1", "once 1", "c 1", "a 2", "c 2"]);
});

test("a once listener removed before it runs never runs", () => {
  const bus = createEventBus();
  const calls: string[] = [];
  const off = bus.once("order.cancelled", () => calls.push("once"));
  bus.on("order.cancelled", () => calls.push("on"));
  off();
  bus.emit("order.cancelled", cancelled("x"));
  assert.deepEqual(calls, ["on"]);
});

test("buses do not share listeners", () => {
  const first = createEventBus();
  const second = createEventBus();
  const calls: string[] = [];
  first.on("order.cancelled", () => calls.push("first"));
  second.emit("order.cancelled", cancelled("x"));
  assert.deepEqual(calls, []);
  first.emit("order.cancelled", cancelled("x"));
  assert.deepEqual(calls, ["first"]);
});
