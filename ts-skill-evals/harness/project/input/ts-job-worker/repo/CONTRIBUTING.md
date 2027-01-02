# Contributing

## Checks

Every change must pass `npx tsc -p tsconfig.json` and `npm test`. Node.js runs the `.ts` files directly by stripping types, so use only syntax that can be stripped: no `enum`, `namespace` or constructor parameter properties.

## When the API service adds a job

`contracts/jobs.ts` belongs to the API service. Its team adds jobs there and copies the file into this repository unchanged; we never edit it here, and nobody here is told when it changes.
