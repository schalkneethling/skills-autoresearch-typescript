Swiftpost, our carrier, posts a tracking update to our webhook every time it scans a parcel, but so far the service only writes a log line for each delivery (`logLine` in `src/webhook.ts`). Please make the service read those updates and act on them.

## Reading a delivery: `parseCarrierEvent` in `src/webhook.ts`

`parseCarrierEvent(body)` takes the body of one webhook delivery, as text. The webhook URL is public, so the body can be anything. It returns `{ ok: true, event }` when the body is a tracking update we understand, and `{ ok: false, error }` when it is not, where `error` is a short message that says what is wrong. It never throws.

The update formats are documented in `src/carrier.ts`. A body is accepted only when all of these hold:

- it is JSON for an object (not an array, not `null`);
- `type` is one of the update types in `src/carrier.ts`;
- `tracking` and `at` are non-empty strings;
- the field of that type is valid:

| `type` | Valid when |
| --- | --- |
| `parcel.in_transit` | `location` is a non-empty string |
| `parcel.delivered` | `signedBy` is a string or `null` |
| `parcel.delivery_failed` | `reason` is one of the failure reasons in `src/carrier.ts` |

`event` has `type`, `tracking`, `at` and the field of its type, with the values from the body, and no other properties: anything else in the body is dropped.

## Acting on an update

`applyEvent(book, event)` in `src/orders.ts` updates the order in `book` whose `tracking` equals the event's `tracking`, and returns `true`. When the book has no such order, it changes nothing and returns `false`. It sets the order's `updatedAt` to the event's `at`, and changes these fields; every other field keeps its value:

| `type` | Changes |
| --- | --- |
| `parcel.in_transit` | `status` to `"in_transit"`, `lastLocation` to the event's `location` |
| `parcel.delivered` | `status` to `"delivered"`, `signedBy` to the event's `signedBy` |
| `parcel.delivery_failed` | `status` to `"delivery_failed"`, `failureReason` to the event's `reason` |

`customerMessage(event)` in `src/messages.ts` returns the text we send the customer about an update:

| Update | Text |
| --- | --- |
| `parcel.in_transit` | `Your parcel <tracking> is on its way. It was last scanned in <location>.` |
| `parcel.delivered`, with a `signedBy` name | `Your parcel <tracking> was delivered and signed for by <signedBy>.` |
| `parcel.delivered`, with `signedBy` null | `Your parcel <tracking> was delivered.` |
| `parcel.delivery_failed` | `We could not deliver your parcel <tracking>: <text>.` where `<text>` is the reason's entry in `FAILURE_TEXT` |

For example, an in-transit update for `SP100` scanned in `Leeds` gives `Your parcel SP100 is on its way. It was last scanned in Leeds.`

Both functions take an `event` as `parseCarrierEvent` returns it for an accepted body.

## Scope

Export `parseCarrierEvent`, `applyEvent` and `customerMessage` from `src/index.ts`, next to what it already exports. Add tests for all three under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
