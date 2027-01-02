/** Reads an environment variable. */
export function readEnv(name: string): string | undefined {
  const value = process.env[name];
  return value === "" ? undefined : value;
}

/**
 * Reads an environment variable and converts it to the type of the fallback,
 * or returns the fallback when the variable is not set.
 * `envFlag("PORT", 8080)` returns a number, `envFlag("DEBUG", false)` a boolean.
 */
export function envFlag(name: string, fallback: string | number | boolean): string | number | boolean {
  const raw = readEnv(name);
  if (raw === undefined) return fallback;
  if (typeof fallback === "number") return Number(raw);
  if (typeof fallback === "boolean") return raw === "true" || raw === "1";
  return raw;
}
