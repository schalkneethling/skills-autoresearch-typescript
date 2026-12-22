import { inKilograms, inKilometres } from "./units.ts";

/**
 * The vehicles we dispatch, smallest first. `maxKg` is the heaviest load each one takes.
 * Fees are in cents: `baseFee` per delivery, plus `perKm` for each started kilometre
 * and `perKg` for each started kilogram.
 */
export const VEHICLES: Record<string, any> = {
  bike: { maxKg: 5, baseFee: 400, perKm: 90, perKg: 20 },
  car: { maxKg: 40, baseFee: 700, perKm: 120, perKg: 15 },
  van: { maxKg: 400, baseFee: 1_500, perKm: 180, perKg: 10 },
};

/** The smallest vehicle that takes a load of `kg` kilograms, or undefined when none does. */
export function vehicleFor(kg: number): string | undefined {
  return Object.keys(VEHICLES).find((name) => VEHICLES[name].maxKg >= kg);
}

/** The fee in cents for sending a weight over a distance, or null when the load is too heavy for the vehicle. */
export function deliveryFee(vehicle: string, weight: number, distance: number): any {
  const rates = VEHICLES[vehicle];
  if (!rates) throw new TypeError("unknown vehicle: " + vehicle);
  const kg = inKilograms(weight);
  if (kg > rates.maxKg) return null;
  return rates.baseFee + rates.perKm * Math.ceil(inKilometres(distance)) + rates.perKg * Math.ceil(kg);
}
