import { renderPage } from "../src/page.ts";
import { loadSettings, type Settings } from "../src/settings.ts";
import { stylesheetFor } from "../src/styles.ts";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
function expectTrue<T extends true>(): void {}

// The theme is always present and can only be one of the two values.
expectTrue<Equal<Settings["theme"], "light" | "dark">>();
expectTrue<Equal<ReturnType<typeof loadSettings>["theme"], "light" | "dark">>();

// The other fields keep their types, so the result is not `any`.
expectTrue<Equal<ReturnType<typeof loadSettings>["name"], string>>();
expectTrue<Equal<ReturnType<typeof loadSettings>["retries"], number>>();
expectTrue<Equal<ReturnType<typeof loadSettings>["verbose"], boolean>>();

// The consumers take Settings and return strings.
expectTrue<Equal<ReturnType<typeof stylesheetFor>, string>>();
expectTrue<Equal<ReturnType<typeof renderPage>, string>>();
