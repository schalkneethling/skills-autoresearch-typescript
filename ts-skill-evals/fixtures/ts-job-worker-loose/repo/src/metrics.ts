import type { Job } from "../contracts/jobs.ts";

/** Counters the operations dashboard graphs. */
export interface Metrics {
  emailsQueued: number;
  imageWorkQueued: number;
  cachePurgesQueued: number;
}

export function createMetrics(): Metrics {
  return { emailsQueued: 0, imageWorkQueued: 0, cachePurgesQueued: 0 };
}

/** Which counter each job adds to. Jobs not listed here are not counted. */
const COUNTER_FOR_JOB: Record<string, keyof Metrics> = {
  "send-welcome-email": "emailsQueued",
  "resize-image": "imageWorkQueued",
  "purge-cache": "cachePurgesQueued",
};

/** Counts a job that was just enqueued. */
export function recordEnqueued(job: Job, metrics: Metrics): void {
  const counter = COUNTER_FOR_JOB[job.name];
  if (counter) metrics[counter] += 1;
}
