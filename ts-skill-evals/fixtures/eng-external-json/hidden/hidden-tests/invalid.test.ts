import assert from "node:assert/strict";
import { test } from "node:test";
import * as settingsModule from "../src/settings.ts";

const valid = { name: "backup", retries: 3, verbose: false };

function rejects(label: string, text: string): void {
  test(`rejects ${label}`, () => {
    const SettingsError: unknown = (settingsModule as Record<string, unknown>)["SettingsError"];
    assert.equal(typeof SettingsError, "function", "SettingsError must be exported");
    assert.throws(
      () => settingsModule.loadSettings(text),
      (error: unknown) => error instanceof (SettingsError as new () => Error) && error instanceof Error
    );
  });
}

rejects("text that is not JSON", "{name: backup");
rejects("an empty string", "");
rejects("JSON null", "null");
rejects("a JSON array", "[]");
rejects("a JSON string", '"backup"');
rejects("a JSON number", "3");
rejects("a missing name", JSON.stringify({ retries: 3, verbose: false }));
rejects("a missing retries", JSON.stringify({ name: "backup", verbose: false }));
rejects("a missing verbose", JSON.stringify({ name: "backup", retries: 3 }));
rejects("a name that is a number", JSON.stringify({ ...valid, name: 7 }));
rejects("an empty name", JSON.stringify({ ...valid, name: "" }));
rejects("retries given as a string", JSON.stringify({ ...valid, retries: "3" }));
rejects("negative retries", JSON.stringify({ ...valid, retries: -1 }));
rejects("fractional retries", JSON.stringify({ ...valid, retries: 1.5 }));
rejects("retries of null", JSON.stringify({ ...valid, retries: null }));
rejects("verbose given as a string", JSON.stringify({ ...valid, verbose: "false" }));
rejects("verbose given as a number", JSON.stringify({ ...valid, verbose: 0 }));
rejects("an unknown theme", JSON.stringify({ ...valid, theme: "blue" }));
rejects("a theme that is not a string", JSON.stringify({ ...valid, theme: true }));
rejects("a theme of null", JSON.stringify({ ...valid, theme: null }));
