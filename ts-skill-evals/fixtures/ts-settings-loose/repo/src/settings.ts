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
};

/** The names of every setting, in the order they are defined. */
export function settingNames(): string[] {
  return Object.keys(SETTINGS);
}

/** The default value of a setting, such as `defaultFor("ui.pageSize")`. */
export function defaultFor(name: string): any {
  return (SETTINGS as Record<string, any>)[name]?.default;
}
