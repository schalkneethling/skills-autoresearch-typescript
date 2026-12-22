import type { Mailer } from "./mailer.ts";
import { MESSAGES } from "./messages.ts";
import { render } from "./render.ts";
import { subjectFor } from "./subjects.ts";

export interface Account {
  email: string;
  name: string;
}

export function sendPasswordReset(mailer: Mailer, account: Account, code: string, minutes: number) {
  const body = render("password.reset", { name: account.name, code, minutes: String(minutes) });
  mailer.send({ to: account.email, subject: subjectFor("password.reset", {}), body });
}

export function sendSignedOut(mailer: Mailer, account: Account) {
  mailer.send({
    to: account.email,
    subject: subjectFor("auth.signedOut", {}),
    body: (MESSAGES as any)["auth.signedOut"],
  });
}
