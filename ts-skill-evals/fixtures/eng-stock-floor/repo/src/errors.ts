/** Thrown when an operation names a SKU the inventory does not track. */
export class UnknownSkuError extends Error {
  override name = "UnknownSkuError";
  readonly sku: string;

  constructor(sku: string) {
    super(`unknown SKU: ${sku}`);
    this.sku = sku;
  }
}
