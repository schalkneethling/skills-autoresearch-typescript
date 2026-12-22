import { checkbox, integer, oneOf, optional, parseForm, text } from "./form.ts";
import { json, type Response } from "./http.ts";
import { PRICES } from "./studio.ts";

const bookingFields = {
  name: text(),
  email: text(),
  workshop: oneOf(["intro-to-pottery", "wheel-throwing", "glazing"]),
  seats: integer(),
  newsletter: checkbox(),
  notes: optional(text()),
};

/** Handles a submitted booking form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleBooking(body: unknown): Response {
  const result = parseForm(bookingFields, body);
  if (!result.ok) return json(400, { errors: result.errors });

  const booking = result.value;
  return json(201, { booking: { ...booking, total: PRICES[booking["workshop"] as string]! * (booking["seats"] as number) } });
}
