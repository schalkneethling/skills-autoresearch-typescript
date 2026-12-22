import { checkbox, integer, oneOf, optional, parseForm, text } from "./form.ts";
import { json, type Response } from "./http.ts";
import { PRICES } from "./studio.ts";

/** Handles a submitted booking form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleBooking(body: any): Response {
  const result = parseForm(
    {
      name: text(),
      email: text(),
      workshop: oneOf(["intro-to-pottery", "wheel-throwing", "glazing"]),
      seats: integer(),
      newsletter: checkbox(),
      notes: optional(text()),
    },
    body,
  );
  if (!result.ok) return json(400, { errors: result.errors });

  const data = result.value!;
  return json(201, { booking: { ...data, total: PRICES[data.workshop]! * data.seats } });
}
