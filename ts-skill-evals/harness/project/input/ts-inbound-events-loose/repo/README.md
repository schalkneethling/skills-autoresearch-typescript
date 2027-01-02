# order-tracking

A small service that keeps track of where each customer's parcel is. Our carrier, Swiftpost, posts a tracking update to our webhook every time it scans a parcel. The service has no HTTP server of its own: the host process passes each webhook body to the functions in `src/webhook.ts`.

| File | What it holds |
| --- | --- |
| `src/carrier.ts` | What Swiftpost's webhook sends |
| `src/webhook.ts` | Handling a webhook delivery |
| `src/orders.ts` | Orders and the order book |
| `src/messages.ts` | The texts we send customers |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
