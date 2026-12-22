The service lists its settings in `src/settings.ts`, but nothing reads them: the upload check and the welcome email still use hard-coded constants. Please add a settings store and use it in those two features.

## The store: `src/store.ts`

Export `createSettings(overrides)`. `overrides` is optional; when given, it is an object whose property names are setting names from `SETTINGS` and whose values are the values those settings start with. It returns a store with three methods:

- `store.get(key)` returns the current value of the setting named `key`, such as `store.get("upload.maxBytes")`.
- `store.set(key, value)` changes the value of the setting named `key`.
- `store.reset(key)` changes the setting named `key` back to its default in `SETTINGS`, even when `overrides` gave it a different starting value.

A new store starts with every setting at its default in `SETTINGS`, then applies each override as `set` would, so an invalid override makes `createSettings` throw. Each store keeps its own values: changing one store does not change another, and nothing changes `SETTINGS`.

`set` checks the value against the setting's definition at run time:

| Kind | Accepted values |
| --- | --- |
| `number` | a finite number (not `NaN`, `Infinity` or `-Infinity`) |
| `boolean` | `true` or `false` |
| `string` | any string |
| `choice` | one of the strings in the setting's `options` |

When the value is not accepted, `set` throws a `TypeError` and the setting keeps its previous value. `get`, `set` and `reset` also throw a `TypeError` when `key` is not a setting in `SETTINGS`.

## The features

- `validateUpload(upload, settings)` in `src/uploads.ts` takes a store as a new second parameter and refuses an upload as `"too large"` when its size is over the store's `upload.maxBytes`.
- `welcomeEmail(user, settings)` in `src/mailer.ts` takes a store as a new second parameter, returns `null` when the store's `mail.enabled` is `false`, and sends from the store's `mail.from`.

In both, `settings` is optional; when it is omitted, the feature uses `createSettings()`, so it behaves as it does today. Everything else about the two features stays as it is.

## Scope

Export `createSettings` from `src/index.ts`, next to what it already exports. Add tests for the store and the two features under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
