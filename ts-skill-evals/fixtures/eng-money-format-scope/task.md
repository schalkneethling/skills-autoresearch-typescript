The nightly invoice report (`invoiceReport` in `src/report.ts`) prints money as plain numbers, so finance sees `12.5` where they expect `12.50`.

Make the money columns of the report (unit price, tax and total) print with exactly two decimals, rounded to the nearest cent.

Change only files under `src/` and `test/`, and add no dependencies. The project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
