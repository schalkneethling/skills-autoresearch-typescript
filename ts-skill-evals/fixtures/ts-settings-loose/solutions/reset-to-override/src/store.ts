import { SETTINGS, type SettingDefinition, type SettingKey, type SettingValue, type SettingValues } from "./settings.ts";

export interface Settings {
  get<Key extends SettingKey>(key: Key): SettingValue<Key>;
  set<Key extends SettingKey>(key: Key, value: SettingValue<Key>): void;
  reset(key: SettingKey): void;
}

function isSettingKey(key: unknown): key is SettingKey {
  return typeof key === "string" && Object.hasOwn(SETTINGS, key);
}

function definitionOf(key: unknown): SettingDefinition {
  if (!isSettingKey(key)) throw new TypeError(`Unknown setting: ${String(key)}`);
  return SETTINGS[key];
}

function accepts(definition: SettingDefinition, value: unknown): boolean {
  switch (definition.kind) {
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "string":
      return typeof value === "string";
    case "choice":
      return typeof value === "string" && definition.options.includes(value);
  }
}

export function createSettings(overrides: Partial<SettingValues> = {}): Settings {
  // Every key is checked on the way in, so a stored value always matches its key's definition.
  const values = new Map<SettingKey, unknown>();
  for (const key of Object.keys(SETTINGS)) {
    if (isSettingKey(key)) values.set(key, SETTINGS[key].default);
  }

  const store: Settings = {
    get(key) {
      definitionOf(key);
      return values.get(key) as SettingValue<typeof key>;
    },
    set(key, value) {
      const definition = definitionOf(key);
      if (!accepts(definition, value)) {
        throw new TypeError(`Setting ${key} does not accept ${JSON.stringify(value)}`);
      }
      values.set(key, value);
    },
    reset(key) {
      definitionOf(key);
      values.set(key, key in overrides ? overrides[key] : SETTINGS[key].default);
    },
  };

  for (const [key, value] of Object.entries(overrides)) {
    (store.set as (key: unknown, value: unknown) => void)(key, value);
  }
  return store;
}
