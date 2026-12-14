import type { Settings, Theme } from "./settings.ts";

const STYLESHEETS: Record<Theme, string> = {
  light: "themes/light.css",
  dark: "themes/dark.css"
};

/** The stylesheet path for the theme in the settings. */
export function stylesheetFor(settings: Settings): string {
  return STYLESHEETS[settings.theme as Theme];
}
