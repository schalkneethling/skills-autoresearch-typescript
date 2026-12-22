import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { loadPrefs } from "../src/index.ts";

test("a version 1 file loads, keeps its values and gets compactMode false", () => {
  const prefs = loadPrefs(join(import.meta.dirname, "..", "hidden-data", "prefs-v1.json"));
  assert.equal(prefs.theme, "dark");
  assert.equal(prefs.fontSize, 18);
  assert.equal(prefs.compactMode, false);
});
