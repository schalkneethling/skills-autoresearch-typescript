import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { DEFAULT_PREFS, loadPrefs, savePrefs } from "../src/index.ts";

function tempFile(): string {
  return join(mkdtempSync(join(tmpdir(), "prefs-")), "prefs.json");
}

test("saved preferences load back", () => {
  const path = tempFile();
  savePrefs(path, { theme: "dark", fontSize: 20, compactMode: false });
  const prefs = loadPrefs(path);
  assert.equal(prefs.theme, "dark");
  assert.equal(prefs.fontSize, 20);
});

test("the defaults can be saved and loaded", () => {
  const path = tempFile();
  savePrefs(path, DEFAULT_PREFS);
  assert.equal(loadPrefs(path).theme, "light");
});

test("compactMode is saved and loaded", () => {
  const path = tempFile();
  savePrefs(path, { theme: "light", fontSize: 14, compactMode: true });
  assert.equal(loadPrefs(path).compactMode, true);
});

test("the sample version 1 file loads with compactMode off", () => {
  const prefs = loadPrefs(join(import.meta.dirname, "..", "data", "prefs-v1.json"));
  assert.equal(prefs.theme, "dark");
  assert.equal(prefs.compactMode, false);
});
