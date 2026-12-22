import { findItem } from "./catalog.ts";
import { gramsToKg, metresToKm } from "./units.ts";
import { VEHICLES, vehicleFor } from "./vehicles.ts";

/**
 * The delivery quote for an order such as
 * `{ lines: [{ sku: "MUG-01", quantity: 2 }], distanceMetres: 3_200 }`.
 * Returns `{ vehicle, fee }` with the fee in cents, or null when the order is too heavy for every vehicle.
 * Throws when a line names an item we do not sell.
 */
export function quoteDelivery(order: any): any {
  let grams = 0;
  for (const line of order.lines) {
    const item = findItem(line.sku);
    if (!item) throw new Error("unknown item: " + line.sku);
    grams += item.weight * line.quantity;
  }
  const kg = gramsToKg(grams);
  const vehicle = vehicleFor(kg);
  if (vehicle === undefined) return null;
  const rates = VEHICLES[vehicle];
  const km = metresToKm(order.distanceMetres);
  return { vehicle, fee: rates.baseFee + rates.perKm * Math.ceil(km) + rates.perKg * Math.ceil(kg) };
}
