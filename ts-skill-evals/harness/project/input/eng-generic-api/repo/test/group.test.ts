import assert from "node:assert/strict";
import { test } from "node:test";
import { groupBy } from "../src/index.ts";

interface Order {
  id: number;
  customer: string;
  status: "open" | "closed";
}

const orders: Order[] = [
  { id: 1, customer: "ada", status: "open" },
  { id: 2, customer: "grace", status: "closed" },
  { id: 3, customer: "ada", status: "closed" }
];

test("groups items by a string property", () => {
  assert.deepEqual(groupBy(orders, "customer"), {
    ada: [orders[0], orders[2]],
    grace: [orders[1]]
  });
});

test("groups items by a number property", () => {
  assert.deepEqual(groupBy(orders, "id"), {
    1: [orders[0]],
    2: [orders[1]],
    3: [orders[2]]
  });
});

test("returns an empty object for no items", () => {
  assert.deepEqual(groupBy([] as Order[], "status"), {});
});
