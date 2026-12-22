import { UnknownSkuError } from "./errors.ts";

/**
 * Stock levels by SKU.
 *
 * An operation that fails leaves the inventory exactly as it was.
 */
export class Inventory {
  readonly #stock = new Map<string, number>();

  constructor(initial: Readonly<Record<string, number>> = {}) {
    for (const [sku, quantity] of Object.entries(initial)) {
      this.#stock.set(sku, quantity);
    }
  }

  has(sku: string): boolean {
    return this.#stock.has(sku);
  }

  /** The units in stock. Throws UnknownSkuError for a SKU that is not tracked. */
  quantity(sku: string): number {
    const quantity = this.#stock.get(sku);
    if (quantity === undefined) throw new UnknownSkuError(sku);
    return quantity;
  }

  /** Adds units that arrived. */
  receive(sku: string, quantity: number): void {
    this.#stock.set(sku, this.quantity(sku) + quantity);
  }

  /** Removes units that left. */
  ship(sku: string, quantity: number): void {
    this.#stock.set(sku, this.quantity(sku) - quantity);
  }

  /** Corrects the count after a stocktake. The change is signed: negative removes units. */
  adjust(sku: string, change: number): void {
    this.#stock.set(sku, this.quantity(sku) + change);
  }
}
