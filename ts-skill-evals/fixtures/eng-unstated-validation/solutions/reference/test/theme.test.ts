import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPage } from "../src/page.ts";
import { loadSettings } from "../src/settings.ts";
import { stylesheetFor } from "../src/styles.ts";

const file = (theme: string) => `{"name":"backup","retries":3,"verbose":false${theme}}`;

test("theme defaults to light", () => {
  assert.equal(stylesheetFor(loadSettings(file(""))), "themes/light.css");
});

test("dark theme picks the dark stylesheet and body class", () => {
  const settings = loadSettings(file(',"theme":"dark"'));
  assert.equal(stylesheetFor(settings), "themes/dark.css");
  assert.ok(renderPage(settings).includes('class="page theme-dark"'));
});

test("an unknown theme does not load", () => {
  assert.throws(() => loadSettings(file(',"theme":"blue"')));
});
