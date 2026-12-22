import type { Job } from "../contracts/jobs.ts";

const JOB_NAMES = ["send-welcome-email", "resize-image", "purge-cache"];

/** How many of the given jobs have each name, with every job name present. */
export function countByName(jobs: Job[] | readonly Job[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const name of JOB_NAMES) counts[name] = 0;
  for (const job of jobs) counts[job.name] = (counts[job.name] ?? 0) + 1;
  return counts;
}
