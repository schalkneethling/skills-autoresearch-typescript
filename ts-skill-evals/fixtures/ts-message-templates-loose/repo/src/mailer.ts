export interface Email {
  to: string;
  subject: string;
  body: string;
}

export interface Mailer {
  send(email: Email): void;
}

/** A mailer that keeps what it sends, for tests and local runs. */
export function memoryMailer() {
  const sent: Email[] = [];
  return {
    sent,
    send(email: Email) {
      sent.push(email);
    },
  };
}
