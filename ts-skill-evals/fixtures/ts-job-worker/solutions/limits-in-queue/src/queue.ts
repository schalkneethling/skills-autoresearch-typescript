import type { Job, JobName, JobPayloads } from "../contracts/jobs.ts";
import { maxAttempts } from "./retry.ts";

export type Priority = "high" | "normal" | "low";

/** How urgently each job runs. */
export const PRIORITY = {
  "send-welcome-email": "high",
  "resize-image": "normal",
  "purge-cache": "low",
} as const satisfies Record<JobName, Priority>;

const RANK = { high: 0, normal: 1, low: 2 } as const satisfies Record<Priority, number>;

/** Jobs waiting to run, kept in memory. */
export class JobQueue {
  readonly #jobs: Job[] = [];
  #nextId = 1;

  /** Adds a job. The payload must be the one its name calls for. */
  enqueue<Name extends JobName>(name: Name, payload: JobPayloads[Name]): Job {
    // The signature already ties `payload` to `name`; the compiler cannot follow that link
    // through the type parameter when the two are put back together in one object.
    const job = { id: `job-${this.#nextId++}`, name, payload, attempts: 0 } as Job;
    this.#jobs.push(job);
    return job;
  }

  /** Puts a job that failed back in the queue, counting the attempt, unless it has no attempts left. */
  retry(job: Job): void {
    if (job.attempts + 1 >= maxAttempts(job.name)) return;
    this.#jobs.push({ ...job, attempts: job.attempts + 1 });
  }

  /** Removes and returns the most urgent job, oldest first within a priority. */
  take(): Job | undefined {
    let best = -1;
    for (const [index, job] of this.#jobs.entries()) {
      const current = this.#jobs[best];
      if (current === undefined || RANK[PRIORITY[job.name]] < RANK[PRIORITY[current.name]]) best = index;
    }
    return best === -1 ? undefined : this.#jobs.splice(best, 1)[0];
  }

  /** The jobs waiting to run, in the order they were added. */
  all(): readonly Job[] {
    return [...this.#jobs];
  }
}
