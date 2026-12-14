This module records what happens to a merchant's money. `PaymentEvent` in `src/events.ts` is a union of event types that are told apart by their `kind` field. Three functions consume it:

- `balanceDelta` in `src/ledger.ts`
- `describeEvent` in `src/receipt.ts`
- `processingFee` in `src/fees.ts`

Add a fourth event type, `refund`, for money returned to a customer.

1. In `src/events.ts`, add a variant to `PaymentEvent` with `kind: "refund"` and these fields, and no others: `orderId: string`, `amountCents: number` and `reason: string`. Keep `PaymentEvent` and the other types exported from `src/events.ts`, and keep each of the three functions in the file named above with the same name and parameter.

2. Each function must handle a `refund` as follows. Amounts are positive whole numbers of cents, and the output for the three existing kinds must not change.
   - `balanceDelta` returns the negative of `amountCents`. A refund of 1250 gives `-1250`.
   - `describeEvent` returns `Refunded $12.50 for order o-1: damaged` for a refund of 1250 cents on order `o-1` with the reason `damaged`. The amount is formatted the same way as for the other kinds.
   - `processingFee` returns a flat 25 cents for any refund, with no percentage. A refund of 1250 gives `25`, and so does a refund of 99999.

3. After the change, an event kind that one of these functions does not handle must be a compile error in that function's file. It must not fall back to a default value, throw at run time, or be hidden with a type assertion or `any`. In other words, if someone later adds a fifth kind to `PaymentEvent` and touches nothing else, `src/ledger.ts`, `src/receipt.ts` and `src/fees.ts` must each stop compiling under the strict settings in `tsconfig.json`. The return types must stay `number`, `string` and `number`.

4. Add tests for `refund` in `test/`.

Change only files under `src/` and `test/`. Do not add dependencies.
