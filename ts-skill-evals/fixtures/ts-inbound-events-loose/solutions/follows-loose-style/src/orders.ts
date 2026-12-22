/**
 * A customer's order and the latest news about its parcel. `status` is `"awaiting_pickup"`
 * until the carrier first reports on the parcel, then `"in_transit"`, `"delivered"` or
 * `"delivery_failed"`.
 */
export interface Order {
  id: string;
  tracking: string;
  status: string;
  /** When the carrier last reported on the parcel, or null before its first report. */
  updatedAt: string | null;
  lastLocation: string | null;
  signedBy: string | null;
  failureReason: string | null;
}

export interface OrderBook {
  /** A copy of the order whose parcel has this tracking number, or undefined when there is none. */
  find(tracking: string): Order | undefined;
  /** Changes the given fields of the order with this tracking number. Returns false when there is none. */
  update(tracking: string, changes: Record<string, any>): boolean;
}

/** A new order whose parcel the carrier has not picked up yet. */
export function newOrder(id: string, tracking: string): Order {
  return {
    id,
    tracking,
    status: "awaiting_pickup",
    updatedAt: null,
    lastLocation: null,
    signedBy: null,
    failureReason: null,
  };
}

/** An order book holding copies of the given orders, keyed by tracking number. */
export function createOrderBook(orders: Order[]): OrderBook {
  const byTracking = new Map<string, Order>();
  for (const order of orders) byTracking.set(order.tracking, { ...order });

  return {
    find(tracking) {
      const order = byTracking.get(tracking);
      return order === undefined ? undefined : { ...order };
    },
    update(tracking, changes) {
      const order = byTracking.get(tracking);
      if (order === undefined) return false;
      Object.assign(order, changes);
      return true;
    },
  };
}

/** Records a tracking update on its order. Returns false when no order has its tracking number. */
export function applyEvent(book: OrderBook, event: any): boolean {
  const changes: Record<string, any> = { updatedAt: event.at };
  if (event.type === "parcel.in_transit") {
    changes["status"] = "in_transit";
    changes["lastLocation"] = event.location;
  } else if (event.type === "parcel.delivered") {
    changes["status"] = "delivered";
    changes["signedBy"] = event.signedBy;
  } else if (event.type === "parcel.delivery_failed") {
    changes["status"] = "delivery_failed";
    changes["failureReason"] = event.reason;
  }
  return book.update(event.tracking, changes);
}
