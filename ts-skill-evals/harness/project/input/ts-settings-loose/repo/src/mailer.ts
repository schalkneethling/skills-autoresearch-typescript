import { getConfig } from "./config.ts";

const MAIL_ENABLED = true;
const MAIL_FROM = "noreply@example.com";

export interface Email {
  from: string;
  to: string;
  subject: string;
  body: string;
}

/** The email sent to a new user, or null when mail is turned off. */
export function welcomeEmail(user: any): Email | null {
  if (!MAIL_ENABLED) return null;
  const baseUrl = getConfig("publicUrl") as string;
  return {
    from: MAIL_FROM,
    to: user.email,
    subject: "Welcome, " + user.name,
    body: "Your media library is ready at " + baseUrl + "/library",
  };
}
