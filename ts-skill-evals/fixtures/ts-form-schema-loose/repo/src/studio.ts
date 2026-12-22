/** Price of one seat, in euros, by workshop. */
export const PRICES: Record<string, number> = {
  "intro-to-pottery": 45,
  "wheel-throwing": 60,
  glazing: 35,
};

/** Which inbox a contact message goes to, by topic. */
export const INBOXES: Record<string, string> = {
  general: "hello@claystudio.example",
  "private-event": "events@claystudio.example",
  "gift-card": "shop@claystudio.example",
};
