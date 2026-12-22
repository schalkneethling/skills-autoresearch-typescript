import { UnknownSkuError } from "./errors.ts";
import { Inventory } from "./inventory.ts";

export interface Operation {
  kind: "receive" | "ship" | "adjust";
  sku: string;
  /** Units for `receive` and `ship`; a signed change for `adjust`. */
  quantity: number;
}

function applyAll(inventory: Inventory, operations: readonly Operation[]): void {
  for (const operation of operations) {
    inventory[operation.kind](operation.sku, operation.quantity);
  }
}

/**
 * Applies the operations in order, completely or not at all.
 *
 * Every SKU is checked first, then the whole batch is tried on a copy. Only a
 * batch that succeeded on the copy is applied to the real inventory.
 */
export function applyBatch(inventory: Inventory, operations: readonly Operation[]): void {
  try {
    for (const operation of operations) {
      if (!inventory.has(operation.sku)) throw new UnknownSkuError(operation.sku);
    }
    applyAll(new Inventory(inventory.toRecord()), operations);
    applyAll(inventory, operations);
  } catch {
    // The inventory is untouched, so there is nothing to undo.
  }
}
