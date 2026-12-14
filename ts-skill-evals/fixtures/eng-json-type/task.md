`JsonValue` in `src/json.ts` is typed `any`, and `isJsonValue` accepts almost anything, so the store in `src/store.ts` can be handed values it cannot keep.

Give both a precise definition.

A JSON value is a value that survives a trip through JSON unchanged: `JSON.parse(JSON.stringify(value))` returns without throwing, and `assert.deepStrictEqual` from `node:assert` accepts the result as equal to the original.

## The type

`JsonValue` describes exactly the values JSON can represent. A value that is not a JSON value, at any depth, must not be assignable to it.

## The guard

`isJsonValue(value: unknown)` becomes a type guard for `JsonValue`. It returns `true` for every JSON value and `false` for everything else, and it never throws.

## Scope

`JsonValue`, `isJsonValue` and `Store` must stay exported from `src/index.ts`. Change only files under `src/` and `test/`, and add no dependencies. Update or add tests in `test/` as you see fit; the project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
