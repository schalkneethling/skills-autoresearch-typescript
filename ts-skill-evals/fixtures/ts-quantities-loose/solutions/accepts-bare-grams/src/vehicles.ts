import { grams, inKilograms, inKilometres, type Distance, type Weight } from "./units.ts";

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

interface Rates {
  readonly maxKg: number;
  readonly baseFee: number;
  readonly perKm: number;
  readonly perKg: number;
}

/**
 * The fee in cents for sending `weight` over `distance` with `vehicle`,
 * or null when the load is over the vehicle's limit. A plain number is read as grams, so existing
 * callers that hold item weights from the catalogue can pass them straight in.
 */
export function deliveryFee(vehicle: string, weight: Weight | number, distance: Distance): number | null {
  if (!Object.hasOwn(VEHICLES, vehicle)) throw new TypeError(`no vehicle named ${vehicle}`);
  const rates: Rates = VEHICLES[vehicle];
  const kg = inKilograms(typeof weight === "number" ? grams(weight) : weight);
  if (kg > rates.maxKg) return null;
  return rates.baseFee + rates.perKm * Math.ceil(inKilometres(distance)) + rates.perKg * Math.ceil(kg);
}
