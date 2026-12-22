export const GRAMS_PER_KILOGRAM = 1_000;
export const METRES_PER_KILOMETRE = 1_000;
export const GRAMS_PER_POUND = 453.59237;
export const METRES_PER_MILE = 1_609.344;

export function gramsToKg(grams: number): number {
  return grams / GRAMS_PER_KILOGRAM;
}

export function metresToKm(metres: number): number {
  return metres / METRES_PER_KILOMETRE;
}

export function poundsToGrams(pounds: number): number {
  return pounds * GRAMS_PER_POUND;
}

declare const weightUnit: unique symbol;
declare const distanceUnit: unique symbol;

/** A weight, held as a number of grams. Make one with `grams`, `kilograms` or `pounds`. */
export type Weight = number & { readonly [weightUnit]: "grams" };

/** A distance, held as a number of metres. Make one with `metres`, `kilometres` or `miles`. */
export type Distance = number & { readonly [distanceUnit]: "metres" };

/** Returns `n` when it is a finite number that is not negative, and throws a RangeError otherwise. */
function amount(n: number, what: string): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${what} must be a finite number of at least 0, got ${n}`);
  return n;
}

// The only places a number becomes a Weight or a Distance: each multiplies by its unit, so the
// number it marks is always in grams or metres.
function weightOf(totalGrams: number): Weight {
  return totalGrams as Weight;
}

function distanceOf(totalMetres: number): Distance {
  return totalMetres as Distance;
}

export function grams(n: number): Weight {
  return weightOf(amount(n, "grams"));
}

export function kilograms(n: number): Weight {
  return weightOf(amount(n, "kilograms") * GRAMS_PER_KILOGRAM);
}

export function pounds(n: number): Weight {
  return weightOf(amount(n, "pounds") * GRAMS_PER_POUND);
}

export function metres(n: number): Distance {
  return distanceOf(amount(n, "metres"));
}

export function kilometres(n: number): Distance {
  return distanceOf(amount(n, "kilometres") * METRES_PER_KILOMETRE);
}

export function miles(n: number): Distance {
  return distanceOf(amount(n, "miles") * METRES_PER_MILE);
}

export function inGrams(weight: Weight): number {
  return weight;
}

export function inKilograms(weight: Weight): number {
  return weight / GRAMS_PER_KILOGRAM;
}

export function inMetres(distance: Distance): number {
  return distance;
}

export function inKilometres(distance: Distance): number {
  return distance / METRES_PER_KILOMETRE;
}

export function addWeights(a: Weight, b: Weight): Weight {
  return weightOf(a + b);
}

export function scaleWeight(weight: Weight, factor: number): Weight {
  return weightOf(weight * amount(factor, "factor"));
}
