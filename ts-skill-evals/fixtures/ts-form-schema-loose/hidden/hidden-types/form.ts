// What callers of parseForm can and cannot write. Every form below is written without type annotations
// or `as const`, the way handler code writes them, so the types of the parsed values come from the fields.
import { checkbox, integer, oneOf, optional, parseForm, text } from "../src/index.ts";

// Untrusted input of unknown shape goes in without a cast.
export function signUp(body: unknown): void {
  const result = parseForm(
    {
      name: text(),
      seats: integer(),
      newsletter: checkbox(),
      notes: optional(text()),
    },
    body,
  );

  // @ts-expect-error the value exists only once ok has been checked
  void result.value.name;

  if (result.ok) {
    const value = result.value;

    // text() gives a string.
    const name: string = value.name;
    // @ts-expect-error a text field is a string, not a number
    const nameAsNumber: number = value.name;

    // integer() gives a number.
    const seats: number = value.seats;
    // @ts-expect-error an integer field is a number, not a string
    const seatsAsString: string = value.seats;

    // checkbox() gives a boolean.
    const newsletter: boolean = value.newsletter;
    // @ts-expect-error a checkbox field is a boolean, not a string
    const newsletterAsString: string = value.newsletter;

    // optional(...) adds undefined.
    const notes: string | undefined = value.notes;
    // @ts-expect-error an optional field may be undefined
    const notesAsString: string = value.notes;

    // @ts-expect-error the form has no email field
    void value.email;

    // @ts-expect-error a successful result has no errors
    void result.errors.name;

    void [name, nameAsNumber, seats, seatsAsString, newsletter, newsletterAsString];
    void [notes, notesAsString];
  } else {
    // The task describes two shapes of `errors`: one message per rejected field, or `_form` alone.
    // A single object with optional properties and a union of the two shapes both model that, so both are accepted.
    const message: string | undefined = "name" in result.errors ? result.errors.name : undefined;
    // @ts-expect-error a failed result has no value
    void result.value.name;
    void message;
  }
}

// Fields declared once and reused, and the output of JSON.parse as input.
const contactFields = {
  topic: oneOf(["general", "private-event", "gift-card"]),
  phone: optional(integer()),
  copyMe: optional(checkbox()),
};

export function contact(raw: string): void {
  const result = parseForm(contactFields, JSON.parse(raw));
  if (!result.ok) return;
  const value = result.value;

  // oneOf(...) gives exactly the listed strings.
  const topic: "general" | "private-event" | "gift-card" = value.topic;
  const everyTopic: Array<typeof value.topic> = ["general", "private-event", "gift-card"];
  // @ts-expect-error "sales" is not one of the listed topics
  const unlistedTopic: typeof value.topic = "sales";

  const phone: number | undefined = value.phone;
  // @ts-expect-error an optional field may be undefined
  const phoneAsNumber: number = value.phone;

  const copyMe: boolean | undefined = value.copyMe;
  // @ts-expect-error an optional field may be undefined
  const copyMeAsBoolean: boolean = value.copyMe;

  // @ts-expect-error the form has no name field
  void value.name;

  void [topic, everyTopic, unlistedTopic, phone, phoneAsNumber, copyMe, copyMeAsBoolean];
}
