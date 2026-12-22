import assert from "node:assert/strict";
import { test } from "node:test";
import { countries, CUSTOMERS, mailingList, seatsByPlan } from "../src/index.ts";

test("adds up seats per plan", () => {
  assert.deepEqual(seatsByPlan(CUSTOMERS), { team: 12, pro: 8, free: 1 });
});

test("lists active customers by name", () => {
  assert.equal(
    mailingList(CUSTOMERS),
    'Ada Lovelace <ada@example.com>\nHopper, Grace <grace@example.com>\nKatherine "Katie" Johnson <katherine@example.com>',
  );
});

test("lists each country once", () => {
  assert.deepEqual(countries(CUSTOMERS), ["GB", "US"]);
});
