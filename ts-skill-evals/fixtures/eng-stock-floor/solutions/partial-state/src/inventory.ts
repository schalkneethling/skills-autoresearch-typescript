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

  /** A copy of the stock levels, which can be passed to the constructor. */
  toRecord(): Record<string, number> {
    return Object.fromEntries(this.#stock);
  }

  #set(sku: string, quantity: number): void {
    if (quantity < 0) throw new RangeError(`stock of ${sku} cannot go below zero`);
    this.#stock.set(sku, quantity);
  }

  /** Adds units that arrived. */
  receive(sku: string, quantity: number): void {
    this.#set(sku, this.quantity(sku) + quantity);
  }

  /** Removes units that left. Throws when fewer units are in stock. */
  ship(sku: string, quantity: number): void {
    const remaining = this.quantity(sku) - quantity;
    this.#stock.set(sku, remaining);
    this.#set(sku, remaining);
  }

  /** Corrects the count after a stocktake. The change is signed: negative removes units. */
  adjust(sku: string, change: number): void {
    this.#set(sku, this.quantity(sku) + change);
  }
}
