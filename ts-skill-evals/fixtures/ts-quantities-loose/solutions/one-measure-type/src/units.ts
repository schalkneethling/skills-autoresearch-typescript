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

/** How many base units (grams or metres) one of each unit is. */
const FACTORS = {
  g: 1,
  kg: GRAMS_PER_KILOGRAM,
  lb: GRAMS_PER_POUND,
  m: 1,
  km: METRES_PER_KILOMETRE,
  mi: METRES_PER_MILE,
} as const;

export type Unit = keyof typeof FACTORS;

/** A weight or a distance: an amount and the unit it was given in. */
export interface Measure {
  readonly amount: number;
  readonly unit: Unit;
}

export type Weight = Measure;
export type Distance = Measure;

function measure(n: number, unit: Unit): Measure {
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${unit} must be a finite number of at least 0, got ${n}`);
  return { amount: n, unit };
}

function inBase(value: Measure): number {
  return value.amount * FACTORS[value.unit];
}

export function grams(n: number): Weight {
  return measure(n, "g");
}

export function kilograms(n: number): Weight {
  return measure(n, "kg");
}

export function pounds(n: number): Weight {
  return measure(n, "lb");
}

export function metres(n: number): Distance {
  return measure(n, "m");
}

export function kilometres(n: number): Distance {
  return measure(n, "km");
}

export function miles(n: number): Distance {
  return measure(n, "mi");
}

export function inGrams(weight: Weight): number {
  return inBase(weight);
}

export function inKilograms(weight: Weight): number {
  return inBase(weight) / GRAMS_PER_KILOGRAM;
}

export function inMetres(distance: Distance): number {
  return inBase(distance);
}

export function inKilometres(distance: Distance): number {
  return inBase(distance) / METRES_PER_KILOMETRE;
}

export function addWeights(a: Weight, b: Weight): Weight {
  return measure(inBase(a) + inBase(b), "g");
}

export function scaleWeight(weight: Weight, factor: number): Weight {
  if (!Number.isFinite(factor) || factor < 0) throw new RangeError(`factor must be a finite number of at least 0, got ${factor}`);
  return measure(inBase(weight) * factor, "g");
}
