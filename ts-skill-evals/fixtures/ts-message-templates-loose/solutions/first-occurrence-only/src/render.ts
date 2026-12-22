import { MESSAGES, type MessageId } from "./messages.ts";

/**
 * The placeholder names in a message text.
 * `PlaceholderName<"Hi {name}, order {orderId}">` is `"name" | "orderId"`.
 */
export type PlaceholderName<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | PlaceholderName<Rest>
  : never;

/** One string for each distinct placeholder of a message. */
export type MessageValues<Id extends MessageId> = {
  readonly [Name in PlaceholderName<(typeof MESSAGES)[Id]>]: string;
};

/** Returns the text of a message with every `{name}` placeholder replaced by its value. */
export function render<Id extends MessageId>(messageId: Id, values: MessageValues<Id>): string {
  let text: string = MESSAGES[messageId];
  for (const [name, value] of Object.entries<string>(values)) {
    text = text.replace(`{${name}}`, () => value);
  }
  return text;
}
