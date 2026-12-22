import assert from "node:assert/strict";
import { test } from "node:test";
import { createSettings, SETTINGS, validateUpload, welcomeEmail } from "../src/index.ts";

// Calls a store method with a value the store's own types may refuse, to check the run-time checks.
function loose(store: unknown): any {
  return store;
}

test("a new store holds every default", () => {
  const settings = createSettings();
  assert.equal(settings.get("upload.maxBytes"), 5_000_000);
  assert.equal(settings.get("upload.storage"), "local");
  assert.equal(settings.get("ui.theme"), "system");
  assert.equal(settings.get("ui.pageSize"), 20);
  assert.equal(settings.get("mail.enabled"), true);
  assert.equal(settings.get("mail.from"), "noreply@example.com");
  assert.equal(settings.get("audit.enabled"), false);
});

test("overrides set the starting values", () => {
  const settings = createSettings({ "ui.theme": "dark", "upload.maxBytes": 10, "mail.enabled": false });
  assert.equal(settings.get("ui.theme"), "dark");
  assert.equal(settings.get("upload.maxBytes"), 10);
  assert.equal(settings.get("mail.enabled"), false);
  assert.equal(settings.get("ui.pageSize"), 20);
});

test("set changes a value, and get reads it back", () => {
  const settings = createSettings();
  settings.set("ui.pageSize", 50);
  settings.set("ui.theme", "light");
  settings.set("audit.enabled", true);
  settings.set("mail.from", "");
  assert.equal(settings.get("ui.pageSize"), 50);
  assert.equal(settings.get("ui.theme"), "light");
  assert.equal(settings.get("audit.enabled"), true);
  assert.equal(settings.get("mail.from"), "");
});

test("set refuses a value of the wrong kind and keeps the old one", () => {
  const settings = loose(createSettings());
  const cases: [string, unknown][] = [
    ["upload.maxBytes", "10"],
    ["upload.maxBytes", Number.NaN],
    ["upload.maxBytes", Number.POSITIVE_INFINITY],
    ["upload.maxBytes", Number.NEGATIVE_INFINITY],
    ["mail.enabled", "false"],
    ["mail.enabled", 0],
    ["mail.from", 42],
    ["ui.theme", true],
  ];
  for (const [key, value] of cases) {
    const before = settings.get(key);
    assert.throws(() => settings.set(key, value), TypeError, `${key} = ${String(value)}`);
    assert.equal(settings.get(key), before, key);
  }
});

test("set refuses a choice that is not one of the options", () => {
  const settings = loose(createSettings());
  settings.set("ui.theme", "dark");
  for (const value of ["blue", "Dark", ""]) {
    assert.throws(() => settings.set("ui.theme", value), TypeError, value);
  }
  assert.throws(() => settings.set("upload.storage", "ftp"), TypeError);
  assert.equal(settings.get("ui.theme"), "dark");
  assert.equal(settings.get("upload.storage"), "local");
});

test("every method refuses a name that is not a setting", () => {
  const settings = loose(createSettings());
  assert.throws(() => settings.get("ui.colour"), TypeError);
  assert.throws(() => settings.set("ui.colour", "dark"), TypeError);
  assert.throws(() => settings.reset("ui.colour"), TypeError);
});

test("an invalid override makes createSettings throw", () => {
  const create = loose(createSettings);
  assert.throws(() => create({ "ui.theme": "blue" }), TypeError);
  assert.throws(() => create({ "upload.maxBytes": "10" }), TypeError);
  assert.throws(() => create({ "ui.colour": "dark" }), TypeError);
});

test("reset goes back to the default, not to the override", () => {
  const settings = createSettings({ "ui.theme": "dark", "upload.maxBytes": 10 });
  settings.set("ui.theme", "light");
  settings.reset("ui.theme");
  settings.reset("upload.maxBytes");
  assert.equal(settings.get("ui.theme"), "system");
  assert.equal(settings.get("upload.maxBytes"), 5_000_000);
});

test("each store keeps its own values and leaves SETTINGS alone", () => {
  const snapshot = JSON.stringify(SETTINGS);
  const first = createSettings({ "ui.pageSize": 5 });
  const second = createSettings();
  first.set("mail.enabled", false);
  assert.equal(second.get("ui.pageSize"), 20);
  assert.equal(second.get("mail.enabled"), true);
  assert.equal(createSettings().get("ui.pageSize"), 20);
  assert.equal(JSON.stringify(SETTINGS), snapshot);
});

test("the upload check reads its limit from the store", () => {
  const small = createSettings({ "upload.maxBytes": 1_000 });
  assert.equal(validateUpload({ name: "a.png", size: 1_000 }, small), null);
  assert.equal(validateUpload({ name: "a.png", size: 1_001 }, small), "too large");
  small.set("upload.maxBytes", 2_000);
  assert.equal(validateUpload({ name: "a.png", size: 1_001 }, small), null);
  assert.equal(validateUpload({ name: "a.png", size: 5_000_001 }), "too large");
  assert.equal(validateUpload({ name: "a.png", size: 5_000_000 }), null);
});

test("the welcome email reads mail.enabled and mail.from from the store", () => {
  const user = { name: "Ada", email: "ada@example.com" };
  assert.equal(welcomeEmail(user, createSettings({ "mail.enabled": false })), null);
  const email = welcomeEmail(user, createSettings({ "mail.from": "team@example.com" }));
  assert.equal(email?.from, "team@example.com");
  assert.equal(email?.to, "ada@example.com");
  assert.equal(email?.subject, "Welcome, Ada");
  assert.equal(welcomeEmail(user)?.from, "noreply@example.com");
});
