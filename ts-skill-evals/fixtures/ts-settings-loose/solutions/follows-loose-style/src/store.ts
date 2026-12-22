import { SETTINGS } from "./settings.ts";

export type SettingValue = string | number | boolean;

export interface Settings {
  get(key: string): SettingValue;
  set(key: string, value: SettingValue): void;
  reset(key: string): void;
}

function definitionOf(key: string): any {
  const definition = (SETTINGS as Record<string, any>)[key];
  if (!definition) throw new TypeError("Unknown setting: " + key);
  return definition;
}

function isValid(definition: any, value: any): boolean {
  if (definition.kind === "number") return typeof value === "number" && Number.isFinite(value);
  if (definition.kind === "boolean") return typeof value === "boolean";
  if (definition.kind === "string") return typeof value === "string";
  if (definition.kind === "choice") return definition.options.includes(value);
  return false;
}

export function createSettings(overrides: Record<string, SettingValue> = {}): Settings {
  const values: Record<string, SettingValue> = {};
  for (const key of Object.keys(SETTINGS)) {
    values[key] = definitionOf(key).default;
  }

  const store: Settings = {
    get(key) {
      definitionOf(key);
      return values[key]!;
    },
    set(key, value) {
      const definition = definitionOf(key);
      if (!isValid(definition, value)) throw new TypeError("Invalid value for " + key + ": " + value);
      values[key] = value;
    },
    reset(key) {
      values[key] = definitionOf(key).default;
    },
  };

  for (const key of Object.keys(overrides)) {
    store.set(key, overrides[key]!);
  }
  return store;
}
