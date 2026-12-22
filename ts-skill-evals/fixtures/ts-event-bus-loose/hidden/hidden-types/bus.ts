// What callers of the bus can and cannot write. Every listener below is written without type
// annotations, the way application code writes them, so its payload type comes from the bus.
import { createEventBus } from "../src/bus.ts";
import { createShop } from "../src/index.ts";
import type { AppEvents } from "../src/events.ts";

const bus = createEventBus();

// A listener receives the payload of the event it was registered for.
const off: () => void = bus.on("order.placed", (payload) => {
  const orderId: string = payload.orderId;
  const customerEmail: string = payload.customerEmail;
  const totalCents: number = payload.totalCents;
  // @ts-expect-error order.placed carries no trackingNumber
  const missing: unknown = payload.trackingNumber;
  void [orderId, customerEmail, totalCents, missing];
});
off();

bus.on("order.shipped", (payload) => {
  const carrier: string = payload.carrier;
  const trackingNumber: string = payload.trackingNumber;
  // @ts-expect-error order.shipped carries no totalCents
  const missing: unknown = payload.totalCents;
  void [carrier, trackingNumber, missing];
});

// once gives its listener the same payload type as on.
const cancelOff: () => void = bus.once("order.cancelled", (payload) => {
  const reason: string = payload.reason;
  // @ts-expect-error order.cancelled carries no customerEmail
  const missing: unknown = payload.customerEmail;
  void [reason, missing];
});
cancelOff();

// A listener written for one event's payload cannot be registered for another event.
const onStockLow = (payload: { sku: string; remaining: number }): void => void payload;
// @ts-expect-error order.placed does not carry sku and remaining
bus.on("order.placed", onStockLow);

// Only the events in AppEvents exist.
// @ts-expect-error misspelt event name
bus.on("order.place", () => {});
// @ts-expect-error misspelt event name
bus.once("order.canceled", () => {});
// @ts-expect-error misspelt event name
bus.emit("order.shiped", { orderId: "1", customerEmail: "a@example.com", carrier: "UPS", trackingNumber: "1Z" });
const someName: string = "order.placed";
// @ts-expect-error a plain string is not known to name an event
bus.emit(someName, { orderId: "1", customerEmail: "a@example.com", totalCents: 1 });

// emit takes exactly the payload of the named event.
bus.emit("order.placed", { orderId: "1", customerEmail: "a@example.com", totalCents: 100 });
bus.emit("order.cancelled", { orderId: "1", reason: "duplicate" });
const shipped: AppEvents["order.shipped"] = { orderId: "1", customerEmail: "a@example.com", carrier: "UPS", trackingNumber: "1Z" };
bus.emit("order.shipped", shipped);
// @ts-expect-error totalCents is a number
bus.emit("order.placed", { orderId: "1", customerEmail: "a@example.com", totalCents: "100" });
// @ts-expect-error order.cancelled needs a reason
bus.emit("order.cancelled", { orderId: "1" });
// @ts-expect-error that is the payload of order.cancelled, not order.shipped
bus.emit("order.shipped", { orderId: "1", reason: "duplicate" });

// The shop's bus is the same kind of bus.
const shop = createShop();
shop.bus.on("order.shipped", (payload) => {
  const trackingNumber: string = payload.trackingNumber;
  // @ts-expect-error order.shipped carries no reason
  const missing: unknown = payload.reason;
  void [trackingNumber, missing];
});
// @ts-expect-error that is the payload of order.placed, not order.cancelled
shop.bus.emit("order.cancelled", { orderId: "1", customerEmail: "a@example.com", totalCents: 100 });
