import { json, type Response } from "./http.ts";
import { INBOXES } from "./studio.ts";
import { validateContact } from "./validate.ts";

/** Handles a submitted contact form. `body` is the parsed request body, exactly as the browser sent it. */
export function handleContact(body: any): Response {
  const result = validateContact(body);
  if (!result.valid) return json(400, { errors: result.errors });

  const data = result.data;
  return json(202, {
    inbox: INBOXES[data.topic],
    message: {
      name: data.name,
      email: data.email,
      topic: data.topic,
      message: data.message,
      phone: data.phone,
      copyMe: data.copyMe,
    },
  });
}
