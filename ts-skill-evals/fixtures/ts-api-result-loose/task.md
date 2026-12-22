The order page needs to load a single order from the shop's API and tell the customer what happened, including when something goes wrong. Please add the loader and the two pieces of page logic that use it.

## The loader: `fetchOrder` in `src/orders.ts`

Export `fetchOrder(fetchFn, orderId)`. `fetchFn` is called the way the global `fetch` is, like the `FetchLike` the other loaders take, and resolves to a standard `Response`. `fetchOrder` calls it once with the URL `API_BASE + "/orders/" + encodeURIComponent(orderId)`.

`fetchOrder` returns a promise that never rejects. It resolves to one of these objects:

| When | Resolves to |
| --- | --- |
| The status is 200 and the body is a valid order | `{ ok: true, order }` |
| The status is 200, but the body is not JSON or not a valid order | `{ ok: false, error: "malformed" }` |
| The status is 404 | `{ ok: false, error: "not-found" }` |
| The status is 401 | `{ ok: false, error: "signed-out" }` |
| The status is 429 | `{ ok: false, error: "rate-limited", retryAfterSeconds }` |
| `fetchFn` rejects, or the status is anything else | `{ ok: false, error: "unavailable" }` |

A valid order is a JSON object with these properties, and `order` holds their values:

- `id`: a non-empty string
- `status`: one of `"pending"`, `"shipped"`, `"delivered"` or `"cancelled"`, the statuses in `STATUS_LABELS`
- `totalCents`: a whole number, zero or more
- `currency`: three capital letters, such as `"EUR"`

`retryAfterSeconds` is the value of the response's `Retry-After` header as a number when the header consists only of digits, such as `"0"` or `"120"`. When the header is missing or holds anything else, it is `60`.

## The order page: `src/order-page.ts`

Both functions take what `fetchOrder` resolved to.

`orderBanner(result)` returns the text shown at the top of the page:

| Result | Text |
| --- | --- |
| an order | `orderSummary(order)` |
| `"not-found"` | `We could not find that order.` |
| `"signed-out"` | `Please sign in to see this order.` |
| `"rate-limited"` | `Too many requests. Try again in N seconds.`, where N is `retryAfterSeconds` |
| `"unavailable"` | `Orders are unavailable right now. Please try again later.` |
| `"malformed"` | `Something went wrong while loading this order.` |

`retryDelayMs(result)` returns how many milliseconds the page waits before loading the order again: `retryAfterSeconds * 1000` for `"rate-limited"`, `5000` for `"unavailable"`, and `null` for every other result, because loading again would not help.

## Scope

Export `fetchOrder`, `orderBanner` and `retryDelayMs` from `src/index.ts`, next to what it already exports. Add tests for them under `test/`, using a fake `fetchFn` as `test/api.test.ts` does, never the network. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
