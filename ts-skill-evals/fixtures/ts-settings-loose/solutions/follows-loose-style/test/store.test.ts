import assert from "node:assert/strict";
import { test } from "node:test";
import { createSettings, validateUpload, welcomeEmail } from "../src/index.ts";

test("starts at the defaults and applies overrides", () => {
  const settings = createSettings({ "ui.theme": "dark" });
  assert.equal(settings.get("ui.theme"), "dark");
  assert.equal(settings.get("upload.maxBytes"), 5_000_000);
});

test("refuses values the definition does not accept", () => {
  const settings = createSettings();
  assert.throws(() => settings.set("ui.theme", "blue"), TypeError);
  assert.throws(() => settings.set("upload.maxBytes", "10"), TypeError);
  assert.throws(() => settings.set("nope", 1), TypeError);
});

test("the features read the store", () => {
  const settings = createSettings({ "upload.maxBytes": 10, "mail.enabled": false });
  assert.equal(validateUpload({ name: "a.png", size: 11 }, settings), "too large");
  assert.equal(welcomeEmail({ name: "Ada", email: "ada@example.com" }, settings), null);
});
