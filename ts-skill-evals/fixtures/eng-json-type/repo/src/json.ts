/** A value the store can keep. Too loose: it accepts anything. */
export type JsonValue = any;

/** Says whether a value can be stored. Too loose: it accepts anything. */
export function isJsonValue(value: unknown): boolean {
  return value !== undefined;
}
