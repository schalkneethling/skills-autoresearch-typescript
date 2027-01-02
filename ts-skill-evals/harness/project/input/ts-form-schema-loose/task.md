The booking and contact forms are validated by hand, field by field, in `src/validate.ts`, and the next forms we plan (gift cards, private events) would repeat that again. Please add a small form module and move the two existing handlers onto it.

## The form module: `src/form.ts`

Export the field builders `text()`, `integer()`, `checkbox()` and `oneOf(options)`, the wrapper `optional(field)`, and `parseForm(fields, input)`.

Each field decides whether it accepts the raw value it is given, and what that value parses to:

| Field | Accepts | Parses to |
| --- | --- | --- |
| `text()` | a string that is not empty after trimming whitespace from both ends | the trimmed string |
| `integer()` | a number for which `Number.isInteger` is true, or a string of one or more digits `0`–`9` with an optional leading `-`, such as `"42"` or `"-3"` | the number, so `"42"` parses to `42` |
| `checkbox()` | `true`, `"on"` or `"true"`; `false` or `"false"`; or a missing value | `true` for `true`, `"on"` and `"true"`, otherwise `false` |
| `oneOf(options)` | a string equal to one of the strings in `options` | that string |
| `optional(field)` | a missing value, or any value `field` accepts | `undefined` for a missing value, otherwise what `field` parses it to |

A value is missing when the input has no property of that name, or the property is `undefined`, `null` or `""`. `text()`, `integer()` and `oneOf(...)` reject a missing value. `optional(...)` accepts a missing value as `undefined` whatever field it wraps, so `optional(checkbox())` parses a missing value to `undefined`, not `false`. A field rejects every value its row does not list: `integer()` rejects `4.5`, `"4.5"`, `" 42"`, `"+5"` and `"abc"`, `text()` rejects `42`, and `checkbox()` rejects `"yes"`.

`oneOf` is always called with the list of allowed strings written inline, such as `oneOf(["s", "m", "l"])`.

`parseForm(fields, input)` takes an object whose properties are fields, such as `{ name: text(), seats: integer() }`, and `input`, the untrusted data a client sent: whatever `JSON.parse` returned for a request body, or a value of unknown shape. It does not change `input`, and it returns one of two results:

- `{ ok: true, value }` when every field accepts the property of `input` with the same name. `value` has one property for each field, holding what that field parsed the property to. Properties of `input` that are not fields are left out of `value`.
- `{ ok: false, errors }` when at least one field rejects its property. `errors` has one property for each field that rejected its value, holding a message that says what is wrong, and no other properties.

When `input` is not an object, or is `null` or an array, `parseForm` returns `{ ok: false, errors }` where `errors` has exactly one property, `_form`, holding a message.

Every message is a non-empty string; its wording is up to you.

## The handlers

`handleBooking` in `src/bookings.ts` and `handleContact` in `src/contact.ts` check their forms with `validateBooking` and `validateContact` from `src/validate.ts`. Change both handlers to check their forms with `parseForm` instead, using the fields those functions check. Each handler must keep answering every request body exactly as it does now, except that the wording of error messages may change.

## Scope

Export `text`, `integer`, `checkbox`, `oneOf`, `optional` and `parseForm` from `src/index.ts`, next to what it already exports. Add tests for the form module under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
