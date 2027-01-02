export interface Settings {
  name: string;
  retries: number;
  verbose: boolean;
}

/**
 * Reads the text of the settings file.
 * Users edit this file by hand, so its contents can be wrong in any way.
 */
export function loadSettings(text: string): Settings {
  return JSON.parse(text) as Settings;
}
