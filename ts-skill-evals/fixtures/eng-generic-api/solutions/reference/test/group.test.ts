import assert from "node:assert/strict";
import { test } from "node:test";
import { groupBy } from "../src/index.ts";

interface Order {
  id: number;
  customer: string;
  status: "open" | "closed";
  express: boolean;
}

const orders: Order[] = [
  { id: 1, customer: "ada", status: "open", express: false },
  { id: 2, customer: "grace", status: "closed", express: true },
  { id: 3, customer: "ada", status: "closed", express: false }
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

test("accepts a readonly array", () => {
  const frozen: readonly Order[] = orders;
  assert.deepEqual(groupBy(frozen, "status"), {
    open: [orders[0]],
    closed: [orders[1], orders[2]]
  });
});

test("returns an empty object for no items", () => {
  assert.deepEqual(groupBy([] as Order[], "status"), {});
});
