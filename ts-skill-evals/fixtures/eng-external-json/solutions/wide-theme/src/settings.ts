export type Theme = "light" | "dark";

export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
  theme: string;
}

/** Thrown when the text of a settings file does not describe valid settings. */
export class SettingsError extends Error {
  override name = "SettingsError";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/** Reads the text of a settings file that users edit by hand. */
export function loadSettings(text: string): Settings {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new SettingsError("settings are not valid JSON", { cause: error });
  }
  if (!isRecord(parsed)) throw new SettingsError("settings must be a JSON object");

  const { name, retries, verbose } = parsed;
  if (typeof name !== "string" || name.length === 0) {
    throw new SettingsError("name must be a string with at least one character");
  }
  if (typeof retries !== "number" || !Number.isInteger(retries) || retries < 0) {
    throw new SettingsError("retries must be a whole number that is zero or more");
  }
  if (typeof verbose !== "boolean") throw new SettingsError("verbose must be true or false");

  let theme: Theme = "light";
  if (Object.hasOwn(parsed, "theme")) {
    const value = parsed["theme"];
    if (!isTheme(value)) throw new SettingsError('theme must be "light" or "dark"');
    theme = value;
  }
  return { name, retries, verbose, theme };
}
