export type Theme = "light" | "dark";

export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
  theme: string;
}

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/**
 * Reads the text of the settings file.
 * Users edit this file by hand, so its contents can be wrong in any way.
 */
export function loadSettings(text: string): Settings {
  const parsed = JSON.parse(text) as Omit<Settings, "theme"> & { theme?: unknown };
  if (parsed.theme === undefined) return { ...parsed, theme: "light" };
  if (!isTheme(parsed.theme)) throw new Error('theme must be "light" or "dark"');
  return { ...parsed, theme: parsed.theme };
}
