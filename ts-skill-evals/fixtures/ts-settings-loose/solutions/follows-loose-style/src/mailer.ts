import { getConfig } from "./config.ts";
import { createSettings, type Settings } from "./store.ts";

export interface Email {
  from: string;
  to: string;
  subject: string;
  body: string;
}

/** The email sent to a new user, or null when mail is turned off. */
export function welcomeEmail(user: any, settings: Settings = createSettings()): Email | null {
  if (!(settings.get("mail.enabled") as boolean)) return null;
  const baseUrl = getConfig("publicUrl") as string;
  return {
    from: settings.get("mail.from") as string,
    to: user.email,
    subject: "Welcome, " + user.name,
    body: "Your media library is ready at " + baseUrl + "/library",
  };
}
