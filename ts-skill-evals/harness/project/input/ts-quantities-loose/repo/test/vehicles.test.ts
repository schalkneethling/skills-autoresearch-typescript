import assert from "node:assert/strict";
import { test } from "node:test";
import { findItem, vehicleFor } from "../src/index.ts";

test("picks the smallest vehicle that takes the load", () => {
  assert.equal(vehicleFor(0.5), "bike");
  assert.equal(vehicleFor(5), "bike");
  assert.equal(vehicleFor(5.5), "car");
  assert.equal(vehicleFor(400), "van");
  assert.equal(vehicleFor(401), undefined);
});

test("finds items by SKU", () => {
  assert.equal(findItem("LAMP-03")?.weight, 2_500);
  assert.equal(findItem("SOFA-99"), undefined);
});
