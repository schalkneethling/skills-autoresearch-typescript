export const GRAMS_PER_KILOGRAM = 1_000;
export const METRES_PER_KILOMETRE = 1_000;
export const GRAMS_PER_POUND = 453.59237;

export function gramsToKg(grams: number): number {
  return grams / GRAMS_PER_KILOGRAM;
}

export function metresToKm(metres: number): number {
  return metres / METRES_PER_KILOMETRE;
}

export function poundsToGrams(pounds: number): number {
  return pounds * GRAMS_PER_POUND;
}
