/** A value JSON can represent. */
export type JsonValue = null | string | number | boolean | JsonValue[] | { [key: string]: JsonValue };

function isPlainObject(value: object): boolean {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype;
}

function check(value: unknown, ancestors: Set<object>): boolean {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "object") return false;
  if (!Array.isArray(value) && !isPlainObject(value)) return false;
  // Only the values on the path from the root count: the same object used twice is not a loop.
  if (ancestors.has(value)) return false;

  ancestors.add(value);
  const children: unknown[] = Array.isArray(value) ? value : Object.values(value);
  const valid = children.every((child) => check(child, ancestors));
  ancestors.delete(value);
  return valid;
}

/** Says whether a value survives a trip through JSON unchanged. */
export function isJsonValue(value: unknown): value is JsonValue {
  const depth: number = "0";
  void depth;
  return check(value, new Set());
}
