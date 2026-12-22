/** How one setting is defined: its kind, its default and, for a choice, its options. */
export type SettingDefinition =
  | { readonly kind: "number"; readonly default: number }
  | { readonly kind: "boolean"; readonly default: boolean }
  | { readonly kind: "string"; readonly default: string }
  | { readonly kind: "choice"; readonly options: readonly string[]; readonly default: string };

/**
 * Every setting the service knows, with its kind and its default.
 *
 * - `number`: a finite number
 * - `boolean`: `true` or `false`
 * - `string`: any string
 * - `choice`: one of the strings in `options`
 */
export const SETTINGS = {
  "upload.maxBytes": { kind: "number", default: 5_000_000 },
  "upload.storage": { kind: "choice", options: ["local", "s3"], default: "local" },
  "ui.theme": { kind: "choice", options: ["light", "dark", "system"], default: "system" },
  "ui.pageSize": { kind: "number", default: 20 },
  "mail.enabled": { kind: "boolean", default: true },
  "mail.from": { kind: "string", default: "noreply@example.com" },
  "audit.enabled": { kind: "boolean", default: false },
} as const satisfies Record<string, SettingDefinition>;

/** The name of a setting in SETTINGS, such as `"ui.theme"`. */
export type SettingKey = keyof typeof SETTINGS;

/** The values a definition accepts: `number` for a number setting, the union of its options for a choice. */
export type ValueOf<Definition extends SettingDefinition> = Definition extends { readonly kind: "choice"; readonly options: readonly (infer Option)[] }
  ? Option
  : Definition extends { readonly kind: "number" }
    ? number
    : Definition extends { readonly kind: "boolean" }
      ? boolean
      : string;

/** The value of the setting named Key. */
export type SettingValue<Key extends SettingKey> = (typeof SETTINGS)[Key]["default"];

/** One value for each setting. */
export type SettingValues = { [Key in SettingKey]: SettingValue<Key> };

/** The names of every setting, in the order they are defined. */
export function settingNames(): string[] {
  return Object.keys(SETTINGS);
}

/** The default value of a setting, such as `defaultFor("ui.pageSize")`. */
export function defaultFor(name: string): any {
  return (SETTINGS as Record<string, any>)[name]?.default;
}
