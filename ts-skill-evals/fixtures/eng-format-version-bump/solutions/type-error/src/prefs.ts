import { readFileSync, writeFileSync } from "node:fs";
import { FORMAT_VERSION, migrate } from "./migrations.ts";

export interface Prefs {
  theme: "light" | "dark";
  fontSize: number;
  compactMode: boolean;
}

export const DEFAULT_PREFS: Prefs = { theme: "light", fontSize: 14, compactMode: false };

function toPrefs(data: Record<string, unknown>): Prefs {
  const { theme, fontSize, compactMode } = data;
  if (theme !== "light" && theme !== "dark") throw new Error("invalid theme");
  if (typeof fontSize !== "number") throw new Error("invalid fontSize");
  if (typeof compactMode !== "boolean") throw new Error("invalid compactMode");
  return { theme, fontSize, compactMode };
}

/** Reads preferences from a file written by this or any older build. */
export function loadPrefs(path: string): Prefs {
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  return toPrefs(migrate(raw));
}

/** Writes preferences in the current file format. */
export function savePrefs(path: string, prefs: Prefs): void {
  const file = {
    version: FORMAT_VERSION,
    theme: prefs.theme,
    fontSize: prefs.fontSize,
    compactMode: prefs.compactMode,
  };
  writeFileSync(path, `${JSON.stringify(file, null, 2)}\n`);
}
export const compactModeLabel: number = "compactMode";
