# shop-cart

The shopping logic behind a small online shop: its catalog, coupons, past orders and each customer's wishlist. It has no user interface or storage of its own: the web app calls these functions and keeps what they return.

| File | What it holds |
| --- | --- |
| `src/catalog.ts` | The products the shop sells, with their prices in cents |
| `src/coupons.ts` | The coupon codes the shop accepts |
| `src/orders.ts` | Orders customers have already placed |
| `src/wishlist.ts` | A customer's saved products, changed through actions |
| `src/money.ts` | Formatting amounts for display |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
