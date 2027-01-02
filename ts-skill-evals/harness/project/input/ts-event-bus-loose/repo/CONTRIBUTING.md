# Contributing

## Checks

Every change must pass `npx tsc -p tsconfig.json` and `npm test`. Node.js runs the `.ts` files directly by stripping types, so use only syntax that can be stripped: no `enum`, `namespace` or constructor parameter properties.
