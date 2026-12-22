import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { savePrefs } from "../src/index.ts";

test("a saved file is version 2", () => {
  const path = join(mkdtempSync(join(tmpdir(), "prefs-")), "prefs.json");
  savePrefs(path, { theme: "light", fontSize: 14, compactMode: true });
  const file: unknown = JSON.parse(readFileSync(path, "utf8"));
  assert.deepEqual(file, { version: 2, theme: "light", fontSize: 14, compactMode: true });
});
