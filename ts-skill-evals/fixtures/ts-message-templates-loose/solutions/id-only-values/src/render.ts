import { MESSAGES, type MessageId } from "./messages.ts";

/** Returns the text of a message with every `{name}` placeholder replaced by its value. */
export function render(messageId: MessageId, values: Readonly<Record<string, string>>): string {
  return MESSAGES[messageId].replace(/\{([^{}]*)\}/g, (placeholder, name: string) => values[name] ?? placeholder);
}
