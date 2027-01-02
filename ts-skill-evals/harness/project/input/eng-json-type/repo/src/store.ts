import { isJsonValue, type JsonValue } from "./json.ts";

/** Keeps values as JSON text under a name. */
export class Store {
  readonly #entries = new Map<string, string>();

  /** Stores a value. Throws a TypeError when the value is not a JSON value. */
  save(name: string, value: unknown): void {
    if (!isJsonValue(value)) {
      throw new TypeError(`cannot store ${name}: not a JSON value`);
    }
    this.#entries.set(name, JSON.stringify(value));
  }

  /** Returns the stored value, or undefined when nothing is stored under the name. */
  load(name: string): JsonValue | undefined {
    const text = this.#entries.get(name);
    return text === undefined ? undefined : (JSON.parse(text) as JsonValue);
  }
}
