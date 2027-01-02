export interface AuditEntry {
  event: string;
  orderId: string;
  detail: string;
}

function describe(event: string, data: any): string {
  switch (event) {
    case "order.placed":
      return "total " + data.totalCents;
    case "order.shipped":
      return data.carrier + " " + data.trackingNumber;
    case "order.cancelled":
      return data.reason;
    default:
      return "";
  }
}

/** The audit trail finance reads: one entry for each thing that happened to an order. */
export function createAuditLog() {
  const entries: AuditEntry[] = [];

  return {
    record(event: string, data: any) {
      entries.push({ event, orderId: data.orderId, detail: describe(event, data) });
    },
    entries(): AuditEntry[] {
      return entries.slice();
    },
  };
}

export type AuditLog = ReturnType<typeof createAuditLog>;
