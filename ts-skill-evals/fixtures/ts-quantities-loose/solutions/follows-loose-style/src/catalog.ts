import { grams } from "./units.ts";

export interface Item {
  sku: string;
  name: string;
  /** In grams. */
  weight: number;
}

export const ITEMS: Item[] = [
  { sku: "MUG-01", name: "Enamel mug", weight: 250 },
  { sku: "BOOK-12", name: "Hardback cookbook", weight: 750 },
  { sku: "LAMP-03", name: "Desk lamp", weight: 2_500 },
  { sku: "CHAIR-07", name: "Folding chair", weight: 12_000 },
];

/** The item with the given SKU, or undefined when we do not sell it. */
export function findItem(sku: string): any {
  return ITEMS.find((item) => item.sku === sku);
}

/** The weight of the item with the given SKU, or undefined when we do not sell it. */
export function itemWeight(sku: string): any {
  const item = findItem(sku);
  return item ? grams(item.weight) : undefined;
}
