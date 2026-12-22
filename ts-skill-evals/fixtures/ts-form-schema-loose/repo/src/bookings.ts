import { json, type Response } from "./http.ts";
import { PRICES } from "./studio.ts";
import { validateBooking } from "./validate.ts";

/** Handles a submitted booking form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleBooking(body: any): Response {
  const result = validateBooking(body);
  if (!result.valid) return json(400, { errors: result.errors });

  const data = result.data;
  const booking = {
    name: data.name,
    email: data.email,
    workshop: data.workshop,
    seats: data.seats,
    newsletter: data.newsletter,
    notes: data.notes,
    total: PRICES[data.workshop]! * data.seats,
  };
  return json(201, { booking });
}
