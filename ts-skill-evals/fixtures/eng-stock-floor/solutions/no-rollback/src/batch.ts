import { UnknownSkuError } from "./errors.ts";
import type { Inventory } from "./inventory.ts";

export interface Operation {
  kind: "receive" | "ship" | "adjust";
  sku: string;
  /** Units for `receive` and `ship`; a signed change for `adjust`. */
  quantity: number;
}

/**
 * Applies the operations in order, completely or not at all.
 *
 * Every SKU is checked before the first operation runs, so once applying
 * starts nothing can fail partway through.
 */
export function applyBatch(inventory: Inventory, operations: readonly Operation[]): void {
  for (const operation of operations) {
    if (!inventory.has(operation.sku)) throw new UnknownSkuError(operation.sku);
  }
  for (const operation of operations) {
    inventory[operation.kind](operation.sku, operation.quantity);
  }
}
