import type { Job } from "../contracts/jobs.ts";
import { assertNever } from "./assert-never.ts";

/** Counters the operations dashboard graphs. */
export interface Metrics {
  emailsQueued: number;
  imageWorkQueued: number;
  cachePurgesQueued: number;
}

export function createMetrics(): Metrics {
  return { emailsQueued: 0, imageWorkQueued: 0, cachePurgesQueued: 0 };
}

/** Counts a job that was just enqueued. */
export function recordEnqueued(job: Job, metrics: Metrics): void {
  switch (job.name) {
    case "send-welcome-email":
      metrics.emailsQueued += 1;
      break;
    case "resize-image":
      metrics.imageWorkQueued += 1;
      break;
    case "purge-cache":
      metrics.cachePurgesQueued += 1;
      break;
    case "archive-account":
      break;
    default:
      assertNever(job);
  }
}
