import { MESSAGES } from "./messages.ts";

export function render(messageId: string, values: Record<string, string>): string {
  const template = (MESSAGES as Record<string, string>)[messageId];
  if (template === undefined) throw new Error("Unknown message: " + messageId);
  let result = template;
  for (const key of Object.keys(values)) {
    result = result.split("{" + key + "}").join(values[key]);
  }
  return result;
}
