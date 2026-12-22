import assert from "node:assert/strict";
import { test } from "node:test";
import { CUSTOMERS, findCustomer, groupBy, pluck, sortBy } from "../src/index.ts";

test("pluck reads one field from every row", () => {
  assert.deepEqual(pluck(CUSTOMERS, "id"), [1, 2, 3, 4]);
});

test("sortBy sorts a copy by one field", () => {
  const sorted = sortBy(CUSTOMERS, "seats");
  assert.deepEqual(pluck(sorted, "seats"), [1, 3, 5, 12]);
  assert.deepEqual(pluck(CUSTOMERS, "seats"), [12, 3, 1, 5]);
});

test("groupBy groups rows by the text of one field", () => {
  const groups = groupBy(CUSTOMERS, "plan");
  assert.deepEqual(Object.keys(groups).sort(), ["free", "pro", "team"]);
  assert.deepEqual(pluck(groups["pro"]!, "id"), [2, 4]);
});

test("findCustomer finds a customer by id", () => {
  assert.equal(findCustomer(3).name, "Alan Turing");
  assert.equal(findCustomer(99), undefined);
});
