/** The regions we bill in. Tax rules depend on the region. */
export const regions = ["eu", "uk", "us"] as const;

/** A region we bill in. */
export type Region = (typeof regions)[number];

/** True when `text` names a region we bill in. */
export function isRegion(text: string): text is Region {
  return regions.some((region) => region === text);
}

/** Sales tax charged on invoices, in basis points (1/100 of a percent). */
export const taxBasisPoints: Readonly<Record<Region, number>> = { eu: 2000, uk: 2000, us: 0 };
