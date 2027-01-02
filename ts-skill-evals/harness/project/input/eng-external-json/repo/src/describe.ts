import { loadSettings } from "./settings.ts";

/** One line for the status bar, for example `backup: 3 retries`. */
export function describeSettings(text: string): string {
  const settings = loadSettings(text);
  const plural = settings.retries === 1 ? "retry" : "retries";
  return `${settings.name}: ${settings.retries} ${plural}${settings.verbose ? " (verbose)" : ""}`;
}
