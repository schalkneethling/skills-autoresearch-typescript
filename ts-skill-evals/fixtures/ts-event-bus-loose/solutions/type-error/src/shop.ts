import { createAuditLog } from "./audit.ts";
import { createEventBus } from "./bus.ts";
import { createOutbox } from "./email.ts";
import { createMetrics } from "./metrics.ts";
import { createOrderService } from "./orders.ts";

/** Builds the whole shop: the order service and everything that reacts to orders. */
export function createShop() {
  const bus = createEventBus();
  const audit = createAuditLog();
  const outbox = createOutbox();
  const metrics = createMetrics();

  bus.on("order.placed", (payload) => {
    audit.record("order.placed", payload);
    outbox.send(payload.customerEmail, "order.placed", payload);
    metrics.track("order.placed", payload);
    const cents: string = payload.totalCents;
    void cents;
  });
  bus.on("order.shipped", (payload) => {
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
