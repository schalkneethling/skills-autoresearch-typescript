import { gramsToKg, metresToKm } from "./units.ts";

/** A weight in grams as label text, such as `"750 g"` or `"2.5 kg"`. */
export function formatWeight(grams: number): string {
  return grams < 1_000 ? `${grams} g` : `${gramsToKg(grams)} kg`;
}

/** A distance in metres as label text, such as `"800 m"` or `"3.2 km"`. */
export function formatDistance(metres: number): string {
  return metres < 1_000 ? `${metres} m` : `${metresToKm(metres)} km`;
}
