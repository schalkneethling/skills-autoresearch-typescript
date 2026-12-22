/** Price of one seat, in euros, by workshop. */
export const PRICES = {
  "intro-to-pottery": 45,
  "wheel-throwing": 60,
  glazing: 35,
} as const satisfies Record<string, number>;

/** Which inbox a contact message goes to, by topic. */
export const INBOXES = {
  general: "hello@claystudio.example",
  "private-event": "events@claystudio.example",
  "gift-card": "shop@claystudio.example",
} as const satisfies Record<string, string>;
