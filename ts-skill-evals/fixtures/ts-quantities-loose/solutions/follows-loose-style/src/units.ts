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

function checkAmount(n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new RangeError("amount must be a finite number of at least 0: " + n);
  return n;
}

// Weights are numbers of grams and distances are numbers of metres.

export function grams(n: number): number {
  return checkAmount(n);
}

export function kilograms(n: number): number {
  return checkAmount(n) * GRAMS_PER_KILOGRAM;
}

export function pounds(n: number): number {
  return poundsToGrams(checkAmount(n));
}

export function metres(n: number): number {
  return checkAmount(n);
}

export function kilometres(n: number): number {
  return checkAmount(n) * METRES_PER_KILOMETRE;
}

export function miles(n: number): number {
  return checkAmount(n) * METRES_PER_MILE;
}

export function inGrams(weight: number): number {
  return weight;
}

export function inKilograms(weight: number): number {
  return gramsToKg(weight);
}

export function inMetres(distance: number): number {
  return distance;
}

export function inKilometres(distance: number): number {
  return metresToKm(distance);
}

export function addWeights(a: number, b: number): number {
  return a + b;
}

export function scaleWeight(weight: number, factor: number): number {
  return weight * checkAmount(factor);
}
