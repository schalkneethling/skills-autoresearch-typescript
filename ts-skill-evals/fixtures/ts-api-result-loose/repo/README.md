# order-portal

The customer-facing part of the shop where people check on their orders. Pages are rendered by the host application; this package holds the code that talks to the shop's API and the text the pages show.

| File | What it holds |
| --- | --- |
| `src/api.ts` | `FetchLike`, the request function every loader takes, and `getJson` |
| `src/account.ts` | The signed-in customer's account and greeting |
| `src/orders.ts` | Order status labels and the one-line order summary |
| `src/money.ts` | Formatting amounts |

Loaders never call the global `fetch` themselves: they take a `FetchLike`, so the host passes `fetch` and tests pass a fake that returns `new Response(...)`.

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
