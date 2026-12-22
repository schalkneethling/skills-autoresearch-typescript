import type { JobName } from "../contracts/jobs.ts";

/** How many attempts each job gets in total before it is given up. */
const MAX_ATTEMPTS: Record<string, number> = {
  "send-welcome-email": 5,
  "resize-image": 3,
  "purge-cache": 1,
};

const DEFAULT_MAX_ATTEMPTS = 3;

export function maxAttempts(name: JobName): number {
  return MAX_ATTEMPTS[name] ?? DEFAULT_MAX_ATTEMPTS;
}
