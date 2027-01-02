import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDistance, formatWeight, gramsToKg, poundsToGrams } from "../src/index.ts";

test("formats weights and distances for labels", () => {
  assert.equal(formatWeight(750), "750 g");
  assert.equal(formatWeight(2_500), "2.5 kg");
  assert.equal(formatDistance(800), "800 m");
  assert.equal(formatDistance(3_200), "3.2 km");
});

test("converts units", () => {
  assert.equal(gramsToKg(1_500), 1.5);
  assert.equal(poundsToGrams(2), 907.18474);
});
