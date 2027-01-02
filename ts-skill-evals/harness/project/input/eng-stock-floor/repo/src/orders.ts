import { applyBatch } from "./batch.ts";
import type { Inventory } from "./inventory.ts";

export interface OrderLine {
  sku: string;
  quantity: number;
}

/** Ships every line of an order and returns the number of units shipped. An order ships completely or not at all. */
export function fulfil(inventory: Inventory, lines: readonly OrderLine[]): number {
  applyBatch(
    inventory,
    lines.map((line) => ({ kind: "ship", sku: line.sku, quantity: line.quantity })),
  );
  return lines.reduce((total, line) => total + line.quantity, 0);
}
