import { checkbox, oneOf, optional, parseForm, text } from "./form.ts";
import { json, type Response } from "./http.ts";
import { INBOXES } from "./studio.ts";

/** Handles a submitted contact form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleContact(body: any): Response {
  const result = parseForm(
    {
      name: text(),
      email: text(),
      topic: oneOf(["general", "private-event", "gift-card"]),
      message: text(),
      phone: optional(text()),
      copyMe: checkbox(),
    },
    body,
  );
  if (!result.ok) return json(400, { errors: result.errors });

  const data = result.value!;
  return json(202, { inbox: INBOXES[data.topic], message: data });
}
