/** Counts events, and adds up revenue from any event that carries `totalCents`. */
export function createMetrics() {
  const counts: any = {};

  return {
    track(event: string, payload: any = {}) {
      counts[event] = (counts[event] || 0) + 1;
      if (payload.totalCents) {
        counts.revenueCents = (counts.revenueCents || 0) + payload.totalCents;
      }
    },
    count(event: string): number {
      return counts[event] || 0;
    },
    revenueCents(): number {
      return counts.revenueCents || 0;
    },
  };
}

export type Metrics = ReturnType<typeof createMetrics>;
