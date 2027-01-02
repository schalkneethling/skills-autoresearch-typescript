import type { AuditLog } from "./audit.ts";
import type { Outbox } from "./email.ts";
import { logEvent } from "./log.ts";
import type { Metrics } from "./metrics.ts";

export interface Order {
  id: string;
  customerEmail: string;
  totalCents: number;
  status: string;
}

export function createOrderService(audit: AuditLog, outbox: Outbox, metrics: Metrics) {
  const orders = new Map<string, Order>();
  let nextId = 1;

  function find(orderId: string): Order {
    const order = orders.get(orderId);
    if (!order) throw new Error("no such order: " + orderId);
    return order;
  }

  return {
    place(customerEmail: string, totalCents: number): Order {
      const order: Order = { id: String(nextId++), customerEmail, totalCents, status: "placed" };
      orders.set(order.id, order);

      const data = { orderId: order.id, customerEmail, totalCents };
      audit.record("order.placed", data);
      outbox.send(customerEmail, "order.placed", data);
      metrics.track("order.placed", data);
      logEvent("order.placed", data);
      return { ...order };
    },

    ship(orderId: string, carrier: string, trackingNumber: string): Order {
      const order = find(orderId);
      if (order.status !== "placed") throw new Error(`cannot ship order ${orderId}: it is ${order.status}`);
      order.status = "shipped";

      const data = { orderId, customerEmail: order.customerEmail, carrier, trackingNumber };
      audit.record("order.shipped", data);
      outbox.send(order.customerEmail, "order.shipped", data);
      logEvent("order.shipped", data);
      return { ...order };
    },

    cancel(orderId: string, reason: string): Order {
      const order = find(orderId);
      if (order.status !== "placed") throw new Error(`cannot cancel order ${orderId}: it is ${order.status}`);
      order.status = "cancelled";

      const data = { orderId, reason };
      audit.record("order.cancelled", data);
      metrics.track("order.cancelled", data);
      logEvent("order.cancelled", data);
      return { ...order };
    },

    get(orderId: string): Order | undefined {
      const order = orders.get(orderId);
      return order && ({ ...order } as Order);
    },
  };
}

export type OrderService = ReturnType<typeof createOrderService>;
