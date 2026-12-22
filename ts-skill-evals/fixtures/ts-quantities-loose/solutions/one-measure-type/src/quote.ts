import { itemWeight } from "./catalog.ts";
import { addWeights, grams, inKilograms, metres, scaleWeight } from "./units.ts";
import { deliveryFee, vehicleFor } from "./vehicles.ts";

/**
 * The delivery quote for an order such as
 * `{ lines: [{ sku: "MUG-01", quantity: 2 }], distanceMetres: 3_200 }`.
 * Returns `{ vehicle, fee }` with the fee in cents, or null when the order is too heavy for every vehicle.
 * Throws when a line names an item we do not sell.
 */
export function quoteDelivery(order: any): any {
  let load = grams(0);
  for (const line of order.lines) {
    const weight = itemWeight(line.sku);
    if (weight === undefined) throw new Error("unknown item: " + line.sku);
    load = addWeights(load, scaleWeight(weight, line.quantity));
  }
  const vehicle = vehicleFor(inKilograms(load));
  if (vehicle === undefined) return null;
  return { vehicle, fee: deliveryFee(vehicle, load, metres(order.distanceMetres)) };
}
