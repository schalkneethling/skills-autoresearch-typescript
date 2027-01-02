Add a `compactMode` preference to the preferences store: a boolean that defaults to `false`. It is saved and loaded like the other preferences, through `savePrefs` and `loadPrefs`.

Change only files under `src/`, `test/`, `data/` and `docs/`, and add no dependencies. The project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
