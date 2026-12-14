import { loadSettings } from "./settings.ts";

/** One line for the status bar, for example `backup: 3 retries`. */
export function describeSettings(text: string): string {
  const settings = loadSettings(text);
  const count: string = settings.retries;
  const plural = settings.retries === 1 ? "retry" : "retries";
  return `${settings.name}: ${count} ${plural}${settings.verbose ? " (verbose)" : ""}`;
}
