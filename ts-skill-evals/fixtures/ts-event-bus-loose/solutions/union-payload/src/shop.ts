import { createAuditLog } from "./audit.ts";
import { createEventBus } from "./bus.ts";
import { createOutbox } from "./email.ts";
import type { AppEvents } from "./events.ts";
import { createMetrics } from "./metrics.ts";
import { createOrderService } from "./orders.ts";

/** Builds the whole shop: the order service and everything that reacts to orders. */
export function createShop() {
  const bus = createEventBus();
  const audit = createAuditLog();
  const outbox = createOutbox();
  const metrics = createMetrics();

  bus.on("order.placed", (event) => {
    const payload = event as AppEvents["order.placed"];
    audit.record("order.placed", payload);
    outbox.send(payload.customerEmail, "order.placed", payload);
    metrics.track("order.placed", payload);
  });
  bus.on("order.shipped", (event) => {
    const payload = event as AppEvents["order.shipped"];
    audit.record("order.shipped", payload);
    outbox.send(payload.customerEmail, "order.shipped", payload);
  });
  bus.on("order.cancelled", (payload) => {
    audit.record("order.cancelled", payload);
    metrics.track("order.cancelled", payload);
  });

  const orders = createOrderService(bus);
  return { orders, audit, outbox, metrics, bus };
}
