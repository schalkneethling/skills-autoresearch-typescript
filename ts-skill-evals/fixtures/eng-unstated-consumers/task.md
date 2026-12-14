Customers can now be refunded. Add a `refund` event to `LedgerEvent` in `src/events.ts`. It has an `amount` (in cents, like the other events) and the `chargeId` of the charge it refunds. A refund should make the balance go down by the refunded amount.

Add a test for it in `test/`.
