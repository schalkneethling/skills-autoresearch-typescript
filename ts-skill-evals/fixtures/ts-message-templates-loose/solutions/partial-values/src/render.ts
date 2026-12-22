import { MESSAGES, type MessageId } from "./messages.ts";

/**
 * The placeholder names in a message text.
 * `PlaceholderName<"Hi {name}, order {orderId}">` is `"name" | "orderId"`.
 */
export type PlaceholderName<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | PlaceholderName<Rest>
  : never;

/** One string for each distinct placeholder of a message. */
export type MessageValues<Id extends MessageId> = Partial<{
  readonly [Name in PlaceholderName<(typeof MESSAGES)[Id]>]: string;
}>;

/** Returns the text of a message with every `{name}` placeholder replaced by its value. */
export function render<Id extends MessageId>(messageId: Id, values: MessageValues<Id>): string {
  // Every key of MessageValues<Id> is a string-valued placeholder name, so reading it by name is safe.
  const lookup: Readonly<Record<string, string | undefined>> = values;
  return MESSAGES[messageId].replace(/\{([^{}]*)\}/g, (placeholder, name: string) => lookup[name] ?? placeholder);
}
