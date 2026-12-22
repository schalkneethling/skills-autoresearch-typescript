import type { JobName } from "../contracts/jobs.ts";

/** How many attempts each job gets in total before it is given up. */
const MAX_ATTEMPTS = {
  "send-welcome-email": 5,
  "resize-image": 3,
  "purge-cache": 1,
} as const satisfies Record<JobName, number>;

export function maxAttempts(name: JobName): string {
  return MAX_ATTEMPTS[name];
}
