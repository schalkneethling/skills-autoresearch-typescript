dotsync cannot tell people when a newer release is out. The release server publishes a manifest of the latest release at `UPDATE_MANIFEST_URL` (`src/urls.ts`). Please add a function that loads it, a notice that the tool can print after a command, and a `dotsync check-update` command.

## Loading the manifest: `src/updates.ts`

Export `loadManifest(transport)`. It calls `transport(UPDATE_MANIFEST_URL)` once, where `transport` is a `Transport` from `src/transport.ts`, and resolves with an object that says how loading went. It never rejects. There are four outcomes, and each is a plain object with exactly the properties listed:

| When | It resolves with |
| --- | --- |
| The server answered with status 200 and a valid manifest | `{ ok: true, manifest }` |
| The transport rejected, because the server could not be reached | `{ ok: false, error: "offline" }` |
| The server answered with any status other than 200 | `{ ok: false, error: "http", status }`, where `status` is the status it answered with |
| The server answered with status 200, but the body is not a valid manifest | `{ ok: false, error: "invalid" }` |

The body is a valid manifest when it is JSON for an object with these two properties:

- `version`: a string of three whole numbers separated by dots, such as `"2.4.0"`.
- `download`: a string that starts with `https://`.

The release server may add other properties to the manifest later. `manifest` in the result is a plain object with only `version` and `download`, copied from the body; any other properties are left out.

## The notice: `src/updates.ts`

Export `updateNotice(result, currentVersion)`. `result` is one of the four outcomes `loadManifest` resolves with. `currentVersion` is optional and defaults to `VERSION` from `src/version.ts`. It returns the text to print, or `null` when there is nothing to say:

| Outcome | Returns |
| --- | --- |
| `ok`, and the manifest's version is newer than `currentVersion` (use `compareVersions`) | `"dotsync <version> is available. Download it from <download>"` |
| `ok`, and the manifest's version is the same as or older than `currentVersion` | `null` |
| `offline` | `null`, because people often work offline and should not be nagged |
| `http` | `"Could not check for updates: the release server answered with status <status>."` |
| `invalid` | `"Could not check for updates: the release server sent a manifest this version cannot read."` |

## The command: `src/commands.ts`

Export `checkUpdateCommand(transport, currentVersion)` next to `pluginsCommand`. `currentVersion` is optional and defaults to `VERSION`. It loads the manifest and resolves with a `CommandResult`:

| Outcome | `exitCode` | `output` |
| --- | --- | --- |
| `ok` with a newer version | `0` | what `updateNotice` returns |
| `ok` with the same or an older version | `0` | `"dotsync <currentVersion> is up to date."` |
| `offline` | `1` | `"Could not reach the release server."` |
| `http` or `invalid` | `1` | what `updateNotice` returns |

## Scope

Export `loadManifest`, `updateNotice` and `checkUpdateCommand` from `src/index.ts`, next to what it already exports. Add tests for them under `test/`, using a fake transport as `test/plugins.test.ts` does; nothing may reach the network. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
