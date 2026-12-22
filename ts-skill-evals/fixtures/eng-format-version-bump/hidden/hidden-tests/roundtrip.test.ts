import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { loadPrefs, savePrefs } from "../src/index.ts";

function tempFile(): string {
  return join(mkdtempSync(join(tmpdir(), "prefs-")), "prefs.json");
}

test("compactMode survives a save and a load", () => {
  for (const compactMode of [true, false]) {
    const path = tempFile();
    savePrefs(path, { theme: "dark", fontSize: 12, compactMode });
    assert.deepEqual(loadPrefs(path), { theme: "dark", fontSize: 12, compactMode });
  }
});

test("a version 2 file loads", () => {
  const path = tempFile();
  writeFileSync(path, JSON.stringify({ version: 2, theme: "light", fontSize: 10, compactMode: true }));
  assert.deepEqual(loadPrefs(path), { theme: "light", fontSize: 10, compactMode: true });
});

test("a file from a newer build is refused", () => {
  const path = tempFile();
  writeFileSync(path, JSON.stringify({ version: 3, theme: "light", fontSize: 10, compactMode: true, density: 2 }));
  assert.throws(() => loadPrefs(path));
});
