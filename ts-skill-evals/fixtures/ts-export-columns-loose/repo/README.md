# customer-admin

The back-office service the support team uses to look up and report on customers. The customer data lives in memory in `src/customers.ts`.

| File | What it holds |
| --- | --- |
| `src/customers.ts` | The customers, and `findCustomer` |
| `src/collections.ts` | `pluck`, `sortBy` and `groupBy` for lists of records |
| `src/report.ts` | Seat totals, the mailing list and the list of countries |
| `src/csv.ts` | `toCsv`, which turns a header and rows into CSV text |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
