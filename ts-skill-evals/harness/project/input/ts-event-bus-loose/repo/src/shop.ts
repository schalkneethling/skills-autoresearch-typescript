import { createAuditLog } from "./audit.ts";
import { createOutbox } from "./email.ts";
import { createMetrics } from "./metrics.ts";
import { createOrderService } from "./orders.ts";

/** Builds the whole shop: the order service and everything that reacts to orders. */
export function createShop() {
  const audit = createAuditLog();
  const outbox = createOutbox();
  const metrics = createMetrics();
  const orders = createOrderService(audit, outbox, metrics);
  return { orders, audit, outbox, metrics };
}
