import assert from "node:assert/strict";
import { test } from "node:test";
import { quoteDelivery } from "../src/index.ts";

test("sends a light order by bike", () => {
  // 2 x 250 g = 0.5 kg, 3.2 km: 400 + 4 x 90 + 1 x 20
  const quote = quoteDelivery({ lines: [{ sku: "MUG-01", quantity: 2 }], distanceMetres: 3_200 });
  assert.deepEqual(quote, { vehicle: "bike", fee: 780 });
});

test("sends a heavier order by car", () => {
  // 12 kg + 2.5 kg = 14.5 kg, 7 km: 700 + 7 x 120 + 15 x 15
  const quote = quoteDelivery({
    lines: [
      { sku: "CHAIR-07", quantity: 1 },
      { sku: "LAMP-03", quantity: 1 },
    ],
    distanceMetres: 7_000,
  });
  assert.deepEqual(quote, { vehicle: "car", fee: 1_765 });
});

test("refuses an order too heavy for every vehicle", () => {
  assert.equal(quoteDelivery({ lines: [{ sku: "CHAIR-07", quantity: 40 }], distanceMetres: 1_000 }), null);
});

test("throws for an item we do not sell", () => {
  assert.throws(() => quoteDelivery({ lines: [{ sku: "SOFA-99", quantity: 1 }], distanceMetres: 1_000 }));
});
