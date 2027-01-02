/** Every product the shop sells, by SKU. Prices are in cents. */
export const CATALOG: Record<string, any> = {
  mug: { name: "Enamel mug", priceCents: 1_200 },
  tote: { name: "Canvas tote", priceCents: 1_800 },
  poster: { name: "Risograph poster", priceCents: 2_500 },
  stickers: { name: "Sticker sheet", priceCents: 450 },
};

/** The product with this SKU, or null when the shop does not sell it. */
export function findProduct(sku: string): any {
  return CATALOG[sku] ?? null;
}

/** The price of a product in cents, such as `priceOf("mug")`. */
export function priceOf(sku: string): any {
  return findProduct(sku)?.priceCents;
}
