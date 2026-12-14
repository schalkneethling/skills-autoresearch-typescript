import assert from "node:assert/strict";
import { test } from "node:test";
import { describeSettings } from "../src/describe.ts";
import { loadSettings, SettingsError } from "../src/settings.ts";

test("loads a valid settings file", () => {
  const settings = loadSettings('{"name":"backup","retries":3,"verbose":false}');
  assert.equal(settings.name, "backup");
  assert.equal(settings.retries, 3);
  assert.equal(settings.verbose, false);
  assert.equal(settings.theme, "light");
});

test("describes settings for the status bar", () => {
  assert.equal(describeSettings('{"name":"backup","retries":3,"verbose":false}'), "backup: 3 retries");
  assert.equal(describeSettings('{"name":"sync","retries":1,"verbose":true}'), "sync: 1 retry (verbose)");
});

test("rejects a file with the wrong shape", () => {
  assert.throws(() => loadSettings('{"name":"backup","retries":"3","verbose":false}'), SettingsError);
  assert.throws(() => loadSettings("not json"), SettingsError);
});
