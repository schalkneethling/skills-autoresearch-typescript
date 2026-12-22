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

/**
 * An amount of one kind of quantity, held in that kind's base unit: grams for a weight,
 * metres for a distance. `Kind` says which.
 */
export interface Quantity<Kind extends "weight" | "distance"> {
  readonly base: number;
}

export type Weight = Quantity<"weight">;
export type Distance = Quantity<"distance">;

function amount(n: number, what: string): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${what} must be a finite number of at least 0, got ${n}`);
  return n;
}

export function grams(n: number): Weight {
  return { base: amount(n, "grams") };
}

export function kilograms(n: number): Weight {
  return { base: amount(n, "kilograms") * GRAMS_PER_KILOGRAM };
}

export function pounds(n: number): Weight {
  return { base: amount(n, "pounds") * GRAMS_PER_POUND };
}

export function metres(n: number): Distance {
  return { base: amount(n, "metres") };
}

export function kilometres(n: number): Distance {
  return { base: amount(n, "kilometres") * METRES_PER_KILOMETRE };
}

export function miles(n: number): Distance {
  return { base: amount(n, "miles") * METRES_PER_MILE };
}

export function inGrams(weight: Weight): number {
  return weight.base;
}

export function inKilograms(weight: Weight): number {
  return weight.base / GRAMS_PER_KILOGRAM;
}

export function inMetres(distance: Distance): number {
  return distance.base;
}

export function inKilometres(distance: Distance): number {
  return distance.base / METRES_PER_KILOMETRE;
}

export function addWeights(a: Weight, b: Weight): Weight {
  return { base: a.base + b.base };
}

export function scaleWeight(weight: Weight, factor: number): Weight {
  return { base: weight.base * amount(factor, "factor") };
}
