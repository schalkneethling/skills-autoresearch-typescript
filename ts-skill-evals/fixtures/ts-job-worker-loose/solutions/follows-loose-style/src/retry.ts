/** How many attempts each job gets in total. Jobs not listed here get one attempt. */
const MAX_ATTEMPTS: Record<string, number> = {
  "send-welcome-email": 5,
  "resize-image": 3,
  "purge-cache": 1,
};

export function maxAttempts(name: string): number {
  return MAX_ATTEMPTS[name] ?? 1;
}
