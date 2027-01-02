import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPage } from "../src/page.ts";
import { loadSettings } from "../src/settings.ts";

const text = '{"name":"backup","retries":3,"verbose":false}';

test("loads a settings file", () => {
  const settings = loadSettings(text);
  assert.equal(settings.name, "backup");
  assert.equal(settings.retries, 3);
  assert.equal(settings.verbose, false);
});

test("renders the page title and body", () => {
  const html = renderPage(loadSettings(text));
  assert.ok(html.includes("<title>backup</title>"));
  assert.ok(html.includes('<body class="page'));
});
