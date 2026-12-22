# order-service

The order side of a small web shop. Placing, shipping and cancelling an order updates the order and tells the rest of the shop: the audit trail finance reads, the customer emails, and the sales metrics.

| File | What it holds |
| --- | --- |
| `src/orders.ts` | The order service: place, ship, cancel |
| `src/events.ts` | Every event the shop publishes, and its payload |
| `src/audit.ts` | The audit trail |
| `src/email.ts` | Email templates and the outbox |
| `src/metrics.ts` | Event counts and revenue |
| `src/log.ts` | The in-memory event log the support dashboard reads |
| `src/shop.ts` | `createShop`, which builds all of the above |

```bash
npm test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
