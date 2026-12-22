import type { Job, JobName } from "../contracts/jobs.ts";

const JOB_NAMES: readonly JobName[] = ["send-welcome-email", "resize-image", "purge-cache"];

/** How many of the given jobs have each name, with every job name present. */
export function countByName(jobs: readonly Job[]): Record<JobName, number> {
  const counts = Object.fromEntries(JOB_NAMES.map((name) => [name, 0])) as Record<JobName, number>;
  for (const job of jobs) counts[job.name] += 1;
  return counts;
}
