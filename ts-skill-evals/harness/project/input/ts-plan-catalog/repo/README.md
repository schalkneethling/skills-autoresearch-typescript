# seat-billing

Accounts, plan changes and monthly invoices for per-seat billing.

```bash
npm run typecheck
npm test
```

## Layout

- `generated/catalog.ts` lists the plans we sell. The billing team's catalog sync regenerates it whenever a plan is added, renamed, repriced or retired, and that change ships on its own, without a code review of this package. Never edit it by hand.
- `src/` is the package. Nothing in `src/` should need to change when the catalog does.
