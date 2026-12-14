export type Theme = "light" | "dark";

export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
  theme: Theme;
}

export class SettingsError extends Error {
  override name = "SettingsError";
}

/** Reads the text of a settings file that users edit by hand. */
export function loadSettings(text: string): Settings {
  let raw: Partial<Settings>;
  try {
    raw = JSON.parse(text) as Partial<Settings>;
  } catch {
    throw new SettingsError("settings are not valid JSON");
  }
  return { ...raw, theme: raw.theme ?? "light" } as Settings;
}
