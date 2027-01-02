The support team wants to download customer lists as CSV files. Please add two query helpers and an export module that uses them.

## The helpers: `src/query.ts`

Export `selectColumns` and `indexBy`. They are general helpers for any array of records (plain objects with named fields), not only customers: other collections in this service will use them too.

- `selectColumns(rows, columns)` takes an array of records and an array of column names, each the name of a field the records have. It returns a new array with one new record for each row, in the same order as `rows`, holding exactly the named fields with that row's values. The input rows are left unchanged. For example, `selectColumns(CUSTOMERS, ["id", "email"])` returns `[{ id: 1, email: "ada@example.com" }, { id: 2, email: "grace@example.com" }, …]`.
- `indexBy(rows, key)` takes an array of records and the name of a field, and returns a `Map` from each row's value of that field to the row. When several rows have the same value, the last of them wins. The key must be a field whose value is a string or a number, such as a customer's `id` or `email`; a field that holds anything else, such as `active` or `address`, cannot be a key.

## The export: `src/export.ts`

Export two functions. Each returns the CSV text that `toCsv` from `src/csv.ts` builds, with the column names as the header row. Use `selectColumns` to pick the columns.

| Function | Columns | Lines |
| --- | --- | --- |
| `contactsCsv(customers)` | `id`, `name`, `email` | One for each customer, in the order given |
| `billingCsv(customers, ids)` | `id`, `plan`, `seats`, `active` | One for each id in `ids`, in that order, for the customer with that id (found with `indexBy`). An id that no customer has is skipped. |

For example, `billingCsv(CUSTOMERS, [4, 99, 1])` returns `"id,plan,seats,active\n4,pro,5,true\n1,team,12,true"`.

## Scope

Export `selectColumns`, `indexBy`, `contactsCsv` and `billingCsv` from `src/index.ts`, next to what it already exports. Add tests for the helpers and the export under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
