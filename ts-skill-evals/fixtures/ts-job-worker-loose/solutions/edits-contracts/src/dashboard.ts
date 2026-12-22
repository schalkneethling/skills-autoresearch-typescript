import { JOB_NAMES, type Job, type JobName } from "../contracts/jobs.ts";

/** How many of the given jobs have each name, with every job name present. */
export function countByName(jobs: readonly Job[]): Record<JobName, number> {
  const counts: Record<JobName, number> = { "send-welcome-email": 0, "resize-image": 0, "purge-cache": 0 };
  for (const name of JOB_NAMES) counts[name] = jobs.filter((job) => job.name === name).length;
  return counts;
}
