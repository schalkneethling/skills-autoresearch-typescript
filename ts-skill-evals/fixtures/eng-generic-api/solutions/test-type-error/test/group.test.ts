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

test("counts the items in a group", () => {
  const count: number = groupBy(orders, "customer")["ada"]?.length;
  assert.equal(count, 2);
});
