/** The regions we bill in. Tax rules depend on the region. */
export const regions = ["eu", "uk", "us"];

export type Region = "eu" | "uk" | "us";

/** True when `text` names a region we bill in. */
export function isRegion(text: string): boolean {
  return regions.includes(text);
}

/** Sales tax charged on invoices, in basis points (1/100 of a percent). */
export const taxBasisPoints: Record<string, number> = { eu: 2000, uk: 2000, us: 0 };
