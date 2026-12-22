import assert from "node:assert/strict";
import { test } from "node:test";
import { createOrderBook, newOrder } from "../src/index.ts";

test("finds an order by its tracking number", () => {
  const book = createOrderBook([newOrder("A1", "SP100"), newOrder("A2", "SP200")]);
  assert.equal(book.find("SP200")?.id, "A2");
  assert.equal(book.find("SP999"), undefined);
});

test("updates only the given fields", () => {
  const book = createOrderBook([newOrder("A1", "SP100")]);
  assert.equal(book.update("SP100", { status: "in_transit" }), true);
  assert.deepEqual(book.find("SP100"), { ...newOrder("A1", "SP100"), status: "in_transit" });
  assert.equal(book.update("SP999", { status: "in_transit" }), false);
});

test("find returns a copy, so changing it leaves the book alone", () => {
  const book = createOrderBook([newOrder("A1", "SP100")]);
  const found = book.find("SP100");
  assert.ok(found);
  found.status = "delivered";
  assert.equal(book.find("SP100")?.status, "awaiting_pickup");
});

test("the book keeps its own copies of the orders it starts with", () => {
  const order = newOrder("A1", "SP100");
  const book = createOrderBook([order]);
  book.update("SP100", { status: "in_transit" });
  assert.equal(order.status, "awaiting_pickup");
});
