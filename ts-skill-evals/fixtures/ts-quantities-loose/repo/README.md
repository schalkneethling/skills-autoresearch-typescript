# courier-service

Prices same-day deliveries. The checkout calls `quoteDelivery` with the items in a basket and the distance from our depot, and shows the vehicle and fee it returns. Fees are in cents.

| File | What it holds |
| --- | --- |
| `src/catalog.ts` | The items we deliver, with their weights in grams |
| `src/vehicles.ts` | The vehicles we dispatch, what they carry and what they cost |
| `src/units.ts` | Unit conversions |
| `src/format.ts` | Weights and distances as text for labels |
| `src/quote.ts` | The delivery quote shown at checkout |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
