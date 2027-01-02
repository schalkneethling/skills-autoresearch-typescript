export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
}

/** Reads the text of a settings file that users edit by hand. */
export function loadSettings(text: string): Settings {
  return JSON.parse(text) as Settings;
}
