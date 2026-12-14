export type Theme = "light" | "dark";

export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
  theme: Theme;
}

/**
 * Reads the text of the settings file.
 * Users edit this file by hand, so its contents can be wrong in any way.
 */
export function loadSettings(text: string): Settings {
  const parsed = JSON.parse(text) as Omit<Settings, "theme"> & { theme?: unknown };
  const theme = parsed.theme || "light";
  if (typeof theme !== "string") throw new Error("theme must be a string");
  return { ...parsed, theme: theme as Theme };
}
