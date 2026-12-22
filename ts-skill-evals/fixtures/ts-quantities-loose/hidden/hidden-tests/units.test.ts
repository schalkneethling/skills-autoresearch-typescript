import assert from "node:assert/strict";
import { test } from "node:test";
import * as units from "../src/index.ts";
import {
  addWeights,
  deliveryFee,
  grams,
  inGrams,
  inKilograms,
  inKilometres,
  inMetres,
  itemWeight,
  kilograms,
  kilometres,
  metres,
  miles,
  pounds,
  quoteDelivery,
  scaleWeight,
} from "../src/index.ts";

// Calls a function with arguments its own types may refuse, to check the run-time checks.
function loose(fn: unknown): any {
  return fn;
}

function near(actual: number, expected: number, message?: string): void {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${message ?? ""} expected ${expected}, got ${actual}`);
}

test("a weight reads back in grams and kilograms, whatever unit made it", () => {
  near(inGrams(grams(1_234)), 1_234);
  near(inKilograms(grams(1_500)), 1.5);
  near(inGrams(kilograms(2.5)), 2_500);
  near(inKilograms(kilograms(0.75)), 0.75);
  near(inGrams(pounds(2)), 907.18474);
  near(inKilograms(pounds(1)), 0.45359237);
  near(inGrams(grams(0)), 0);
});

test("a distance reads back in metres and kilometres, whatever unit made it", () => {
  near(inMetres(metres(800)), 800);
  near(inKilometres(metres(3_200)), 3.2);
  near(inMetres(kilometres(2.5)), 2_500);
  near(inKilometres(miles(1)), 1.609344);
  near(inMetres(miles(2)), 3_218.688);
  near(inKilometres(kilometres(0)), 0);
});

test("every unit refuses a negative or non-finite amount with a RangeError", () => {
  const makers = { grams, kilograms, pounds, metres, kilometres, miles };
  for (const [name, make] of Object.entries(makers)) {
    for (const n of [-1, -0.001, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => loose(make)(n), RangeError, `${name}(${n})`);
    }
  }
});

test("addWeights adds weights made in different units", () => {
  near(inGrams(addWeights(grams(250), kilograms(1))), 1_250);
  near(inKilograms(addWeights(kilograms(2), grams(500))), 2.5);
  near(inGrams(addWeights(pounds(1), grams(0))), 453.59237);
  const first = grams(100);
  addWeights(first, grams(200));
  near(inGrams(first), 100, "addWeights leaves its arguments alone");
});

test("scaleWeight multiplies a weight, and refuses a negative or non-finite factor", () => {
  near(inGrams(scaleWeight(grams(250), 3)), 750);
  near(inKilograms(scaleWeight(kilograms(2), 0.5)), 1);
  near(inGrams(scaleWeight(kilograms(2), 0)), 0);
  for (const factor of [-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.throws(() => loose(scaleWeight)(grams(250), factor), RangeError, String(factor));
  }
});

test("itemWeight reads the catalogue, and is undefined for an item we do not sell", () => {
  const book = itemWeight("BOOK-12");
  assert.ok(book !== undefined);
  near(inGrams(book), 750);
  const chair = itemWeight("CHAIR-07");
  assert.ok(chair !== undefined);
  near(inKilograms(chair), 12);
  assert.equal(itemWeight("SOFA-99"), undefined);
});

test("deliveryFee charges the base fee plus each started kilometre and kilogram", () => {
  assert.equal(deliveryFee("bike", kilograms(2), kilometres(3)), 400 + 3 * 90 + 2 * 20);
  assert.equal(deliveryFee("bike", grams(2_001), metres(3_001)), 820);
  assert.equal(deliveryFee("bike", grams(0), metres(0)), 400);
  assert.equal(deliveryFee("car", pounds(3), miles(1)), 700 + 2 * 120 + 2 * 15);
  assert.equal(deliveryFee("van", kilograms(100), kilometres(10)), 1_500 + 10 * 180 + 100 * 10);
});

test("deliveryFee is null for a load over the vehicle's limit, and takes a load exactly at it", () => {
  assert.equal(deliveryFee("bike", kilograms(5), kilometres(1)), 400 + 90 + 5 * 20);
  assert.equal(deliveryFee("bike", grams(5_001), kilometres(1)), null);
  assert.equal(deliveryFee("car", kilograms(41), kilometres(1)), null);
  assert.equal(deliveryFee("van", kilograms(400), kilometres(1)), 1_500 + 180 + 400 * 10);
});

test("deliveryFee throws a TypeError for a vehicle we do not have", () => {
  assert.throws(() => loose(deliveryFee)("truck", kilograms(1), kilometres(1)), TypeError);
});

test("quoteDelivery returns what it did before the change", () => {
  assert.deepEqual(quoteDelivery({ lines: [{ sku: "MUG-01", quantity: 2 }], distanceMetres: 3_200 }), {
    vehicle: "bike",
    fee: 780,
  });
  // 4 x 250 g + 3 x 750 g + 1 x 2.5 kg = 5.75 kg, 12.5 km: 700 + 13 x 120 + 6 x 15
  assert.deepEqual(
    quoteDelivery({
      lines: [
        { sku: "MUG-01", quantity: 4 },
        { sku: "BOOK-12", quantity: 3 },
        { sku: "LAMP-03", quantity: 1 },
      ],
      distanceMetres: 12_500,
    }),
    { vehicle: "car", fee: 2_350 },
  );
  // 4 x 250 g = exactly 1 kg, 0 m: 400 + 0 + 1 x 20
  assert.deepEqual(quoteDelivery({ lines: [{ sku: "MUG-01", quantity: 4 }], distanceMetres: 0 }), {
    vehicle: "bike",
    fee: 420,
  });
  // 20 x 12 kg = 240 kg, 1 km: 1500 + 180 + 240 x 10
  assert.deepEqual(quoteDelivery({ lines: [{ sku: "CHAIR-07", quantity: 20 }], distanceMetres: 1_000 }), {
    vehicle: "van",
    fee: 4_080,
  });
  assert.equal(quoteDelivery({ lines: [{ sku: "CHAIR-07", quantity: 34 }], distanceMetres: 1_000 }), null);
  assert.throws(() => quoteDelivery({ lines: [{ sku: "SOFA-99", quantity: 1 }], distanceMetres: 1_000 }));
});

test("the existing helpers still work", () => {
  assert.equal(units.gramsToKg(1_500), 1.5);
  assert.equal(units.metresToKm(3_200), 3.2);
  assert.equal(units.poundsToGrams(2), 907.18474);
  assert.equal(units.formatWeight(2_500), "2.5 kg");
});
