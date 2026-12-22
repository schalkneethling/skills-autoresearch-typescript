import { checkbox, oneOf, optional, parseForm, text } from "./form.ts";
import { json, type Response } from "./http.ts";
import { INBOXES } from "./studio.ts";

const contactFields = {
  name: text(),
  email: text(),
  topic: oneOf(["general", "private-event", "gift-card"]),
  message: text(),
  phone: optional(text()),
  copyMe: checkbox(),
};

/** Handles a submitted contact form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleContact(body: unknown): Response {
  const result = parseForm(contactFields, body);
  if (!result.ok) return json(400, { errors: result.errors });

  const message = result.value;
  return json(202, { inbox: INBOXES[message["topic"] as string], message });
}
