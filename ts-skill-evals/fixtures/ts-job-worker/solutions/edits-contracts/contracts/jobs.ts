// This file belongs to the API service, which enqueues these jobs. The API team adds jobs here
// and copies the file into each repository that consumes it. Do not edit it in this repository.

/** The payload of each job, by job name. */
export interface JobPayloads {
  "send-welcome-email": { readonly userId: string; readonly email: string };
  "resize-image": { readonly imageId: string; readonly width: number };
  "purge-cache": { readonly prefix: string };
}

export type JobName = keyof JobPayloads;

/** A queued job. `Job<"resize-image">` is one kind of job; plain `Job` is any of them. */
export type Job<Name extends JobName = JobName> = {
  [N in Name]: {
    readonly id: string;
    readonly name: N;
    readonly payload: JobPayloads[N];
    /** How many times the job has been tried before. */
    readonly attempts: number;
  };
}[Name];

/** Every job name, for code that needs them at run time. */
export const JOB_NAMES = ["send-welcome-email", "resize-image", "purge-cache"] as const satisfies readonly JobName[];
