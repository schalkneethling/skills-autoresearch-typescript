import type { Job, JobName, JobPayloads } from "../contracts/jobs.ts";
import { maxAttempts } from "./retry.ts";

export type Priority = "high" | "normal" | "low";

/** How urgently each job runs. Jobs not listed here run at normal priority. */
export const PRIORITY: Record<string, Priority> = {
  "send-welcome-email": "high",
  "resize-image": "normal",
  "purge-cache": "low",
};

const RANK: Record<string, number> = { high: 0, normal: 1, low: 2 };

function rankOf(name: string): number {
  return RANK[PRIORITY[name] ?? "normal"]!;
}

/** Jobs waiting to run, kept in memory. */
export class JobQueue {
  private jobs: Job[] = [];
  private nextId = 1;

  /** Adds a job. */
  enqueue(name: JobName, payload: JobPayloads[JobName]): Job {
    const job = { id: `job-${this.nextId++}`, name, payload, attempts: 0 } as Job;
    this.jobs.push(job);
    return job;
  }

  /** Puts a job that failed back in the queue, counting the attempt, unless it has no attempts left. */
  retry(job: Job): void {
    if (job.attempts + 1 >= maxAttempts(job.name)) return;
    this.jobs.push({ ...job, attempts: job.attempts + 1 });
  }

  /** Removes and returns the most urgent job, oldest first within a priority. */
  take(): Job | undefined {
    let best = -1;
    for (let i = 0; i < this.jobs.length; i++) {
      if (best === -1 || rankOf(this.jobs[i]!.name) < rankOf(this.jobs[best]!.name)) best = i;
    }
    return best === -1 ? undefined : this.jobs.splice(best, 1)[0];
  }

  /** The jobs waiting to run, in the order they were added. */
  all(): Job[] {
    return [...this.jobs];
  }
}
