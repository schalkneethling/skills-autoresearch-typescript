import type { Job, JobName } from "../contracts/jobs.ts";

/** How many of the given jobs have each name. */
export function countByName(jobs: readonly Job[]): Partial<Record<JobName, number>> {
  const counts: Partial<Record<JobName, number>> = {};
  for (const job of jobs) counts[job.name] = (counts[job.name] ?? 0) + 1;
  return counts;
}
