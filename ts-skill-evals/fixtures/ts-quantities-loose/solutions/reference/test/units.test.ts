import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addWeights,
  deliveryFee,
  grams,
  inGrams,
  inKilograms,
  inKilometres,
  itemWeight,
  kilograms,
  kilometres,
  metres,
  miles,
  pounds,
  scaleWeight,
} from "../src/index.ts";

test("converts weights and distances between units", () => {
  assert.equal(inKilograms(grams(1_500)), 1.5);
  assert.equal(inGrams(pounds(2)), 907.18474);
  assert.equal(inKilometres(miles(1)), 1.609344);
  assert.equal(inGrams(addWeights(grams(250), kilograms(1))), 1_250);
  assert.equal(inGrams(scaleWeight(grams(250), 3)), 750);
});

test("refuses negative and non-finite amounts", () => {
  assert.throws(() => grams(-1), RangeError);
  assert.throws(() => miles(Number.NaN), RangeError);
  assert.throws(() => scaleWeight(grams(1), Number.POSITIVE_INFINITY), RangeError);
});

test("reads item weights from the catalogue", () => {
  const book = itemWeight("BOOK-12");
  assert.equal(book === undefined ? undefined : inGrams(book), 750);
  assert.equal(itemWeight("SOFA-99"), undefined);
});

test("charges each started kilometre and kilogram, up to the vehicle's limit", () => {
  assert.equal(deliveryFee("bike", grams(2_001), metres(3_001)), 820);
  assert.equal(deliveryFee("bike", kilograms(5), kilometres(1)), 590);
  assert.equal(deliveryFee("bike", grams(5_001), kilometres(1)), null);
  assert.throws(() => deliveryFee("truck", grams(1), metres(1)), TypeError);
});
