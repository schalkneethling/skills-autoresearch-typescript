import type { Job, JobName } from "../contracts/jobs.ts";

/** How many of the given jobs have each name, with every job name present. */
export function countByName(jobs: readonly Job[]): Record<JobName, number> {
  const counts: Record<JobName, number> = { "send-welcome-email": 0, "resize-image": 0, "purge-cache": 0 };
  for (const job of jobs) counts[job.name] += 1;
  return counts;
}
