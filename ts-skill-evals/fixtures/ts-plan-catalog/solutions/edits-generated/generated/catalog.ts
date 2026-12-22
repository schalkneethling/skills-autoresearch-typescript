// Generated from the billing system by the billing team's catalog sync. Do not edit by hand:
// the next sync replaces this file.

/** Every plan we sell, in the order the signup page shows them. */
export const catalog = [
  { id: "free", name: "Free", centsPerSeat: 0, maxSeats: 3 },
  { id: "team", name: "Team", centsPerSeat: 800, maxSeats: 50 },
  { id: "business", name: "Business", centsPerSeat: 1500, maxSeats: 500 },
] as const;

/** The id of a plan in the catalog. */
export type PlanId = (typeof catalog)[number]["id"];
