The order service currently calls the audit log, the outbox and the metrics itself, so every new feature that cares about orders means another change to `src/orders.ts`. Please add a small event bus, have the order service publish its events on it, and have the audit log, the outbox and the metrics react to those events instead.

## The bus: `src/bus.ts`

Export `createEventBus()`. Called with no arguments, it returns a new bus for the events listed in `AppEvents` in `src/events.ts`. Each bus starts with no listeners, and buses do not share listeners. A bus has three methods:

- `bus.on(event, listener)` registers `listener` for the event named `event`, one of the names in `AppEvents`, such as `"order.placed"`. It returns a function that removes that listener. Calling the returned function again does nothing, and it never removes any other listener.
- `bus.once(event, listener)` works like `on`, except that the listener is removed just before its first call, so it runs at most once. It also returns a function that removes the listener if it has not run yet.
- `bus.emit(event, payload)` calls each listener that was registered for that event at the moment `emit` was called, synchronously, in the order the listeners were registered (listeners added with `on` and with `once` share one order), passing `payload` as the only argument. `payload` has the shape `AppEvents` gives for that event. Listeners for other events are not called, and when the event has no listeners, `emit` does nothing.

## The order service: `src/orders.ts`

Change `createOrderService` to take one argument, the bus: `createOrderService(bus)`. It no longer takes or calls the audit log, the outbox or the metrics. Instead, after each successful change it emits one event on the bus:

| Method | Event | Payload |
| --- | --- | --- |
| `place(customerEmail, totalCents)` | `"order.placed"` | `orderId`, `customerEmail`, `totalCents` |
| `ship(orderId, carrier, trackingNumber)` | `"order.shipped"` | `orderId`, the order's `customerEmail`, `carrier`, `trackingNumber` |
| `cancel(orderId, reason)` | `"order.cancelled"` | `orderId`, `reason` |

A call that throws, as `ship` and `cancel` do today for an unknown order or one that is not `"placed"`, emits nothing. The methods otherwise behave and return what they do today.

## Wiring it up: `src/shop.ts`

`createShop()` creates one bus, passes it to `createOrderService`, and returns it as `bus` next to what it already returns: `{ orders, audit, outbox, metrics, bus }`. The audit log, the outbox and the metrics each listen on that bus and react to every emitted event, whoever emits it, exactly as the order service called them before:

| Event | Audit log | Outbox | Metrics |
| --- | --- | --- | --- |
| `"order.placed"` | `record("order.placed", payload)` | `send(payload.customerEmail, "order.placed", payload)` | `track("order.placed", payload)` |
| `"order.shipped"` | `record("order.shipped", payload)` | `send(payload.customerEmail, "order.shipped", payload)` | nothing |
| `"order.cancelled"` | `record("order.cancelled", payload)` | nothing | `track("order.cancelled", payload)` |

## Scope

Add tests for the bus and the order service under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
