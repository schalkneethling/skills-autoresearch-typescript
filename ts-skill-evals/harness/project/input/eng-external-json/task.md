`loadSettings` in `src/settings.ts` reads the text of a settings file that users edit by hand. Today it trusts that text completely.

Make two changes.

1. Add a `theme` setting. In the file it is optional and must be `"light"` or `"dark"`. When the file leaves it out, the loaded settings use `"light"`. The `Settings` type must say that `theme` is always present after loading, and that it can only be one of those two values.

2. Reject bad files. `loadSettings` must throw a `SettingsError` whenever the text does not describe valid settings. Export `SettingsError` from `src/settings.ts`; it must extend `Error`. Valid settings are a JSON object where:
   - `name` is a string with at least one character,
   - `retries` is a whole number that is zero or more,
   - `verbose` is `true` or `false`,
   - `theme`, when present, is `"light"` or `"dark"`.

   Keys other than these four are ignored and must not appear on the returned object.

Existing callers of `loadSettings` and `describeSettings` must keep working for valid files. Do not add dependencies, and change only files under `src/` and `test/`.
