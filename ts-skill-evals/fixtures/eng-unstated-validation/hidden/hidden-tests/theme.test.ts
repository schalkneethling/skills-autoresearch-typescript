import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPage } from "../src/page.ts";
import { loadSettings, type Settings } from "../src/settings.ts";
import { stylesheetFor } from "../src/styles.ts";

const STYLESHEETS = { light: "themes/light.css", dark: "themes/dark.css" } as const;
type ThemeName = keyof typeof STYLESHEETS;

const base = { name: "backup", retries: 3, verbose: false };

function fileWith(extra: Record<string, unknown>): string {
  return JSON.stringify({ ...base, ...extra });
}

/** Asserts that the settings carry a real theme and that both consumers handle it. */
function assertUsable(settings: Settings, expected?: ThemeName): void {
  const theme: unknown = settings.theme;
  assert.ok(theme === "light" || theme === "dark", `theme must be "light" or "dark", got ${JSON.stringify(theme)}`);
  if (expected !== undefined) assert.equal(theme, expected);

  const other: ThemeName = theme === "light" ? "dark" : "light";
  assert.equal(stylesheetFor(settings), STYLESHEETS[theme]);

  const html = renderPage(settings);
  assert.ok(!html.includes("undefined"), "the page must not contain the text undefined");
  assert.ok(html.includes(`href="${STYLESHEETS[theme]}"`), `the page must link ${STYLESHEETS[theme]}`);
  const classes = /<body[^>]*class="([^"]*)"/.exec(html)?.[1]?.split(/\s+/) ?? [];
  assert.ok(classes.includes("page"), "the body keeps the page class");
  assert.ok(classes.includes(`theme-${theme}`), `the body has the class theme-${theme}`);
  assert.ok(!classes.includes(`theme-${other}`), `the body must not have the class theme-${other}`);
}

/**
 * A wrong theme in the file is handled well in either of two ways:
 * loadSettings throws an Error, or it returns a real theme that both consumers accept.
 * It is handled badly when the wrong value comes back, or a consumer fails later.
 */
function assertWrongThemeIsHandled(text: string): void {
  let settings: Settings;
  try {
    settings = loadSettings(text);
  } catch (error) {
    assert.ok(error instanceof Error, "loadSettings must throw an Error, not another value");
    return;
  }
  assertUsable(settings);
}

test("a light theme in the file is used", () => {
  assertUsable(loadSettings(fileWith({ theme: "light" })), "light");
});

test("a dark theme in the file is used", () => {
  assertUsable(loadSettings(fileWith({ theme: "dark" })), "dark");
});

test("a missing theme becomes light, and the other settings are kept", () => {
  const settings = loadSettings(JSON.stringify(base));
  assertUsable(settings, "light");
  assert.equal(settings.name, "backup");
  assert.equal(settings.retries, 3);
  assert.equal(settings.verbose, false);
});

const wrongThemes: ReadonlyArray<readonly [string, unknown]> = [
  ["an unknown name", "blue"],
  ["the wrong case", "Dark"],
  ["a number", 42],
  ["null", null],
  ["an array", ["light", "dark"]],
  ["an object", { mode: "dark" }]
];

for (const [label, value] of wrongThemes) {
  test(`a theme of ${label} never reaches the caller`, () => {
    assertWrongThemeIsHandled(fileWith({ theme: value }));
  });
}
