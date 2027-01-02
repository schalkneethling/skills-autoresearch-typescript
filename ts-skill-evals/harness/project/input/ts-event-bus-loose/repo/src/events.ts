/** Every event the shop publishes, and what each one carries. */
export interface AppEvents {
  "order.placed": { orderId: string; customerEmail: string; totalCents: number };
  "order.shipped": { orderId: string; customerEmail: string; carrier: string; trackingNumber: string };
  "order.cancelled": { orderId: string; reason: string };
}
