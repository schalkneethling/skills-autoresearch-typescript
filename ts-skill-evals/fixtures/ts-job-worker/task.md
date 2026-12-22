The API service already enqueues jobs (see `contracts/jobs.ts` and `src/queue.ts`), but nothing runs them yet. Please add the worker side: the code that runs a job, the retry limit for each job, and a count of waiting jobs for the operations dashboard.

## Running a job: `src/worker.ts`

Export `runJob(job, services)`. `job` is a queued `Job` from `contracts/jobs.ts` and `services` is the `Services` object from `src/services.ts`. It makes one attempt at the job and returns a promise that resolves when the work is done, or rejects with the error from the service when the work fails.

| Job | What it does |
| --- | --- |
| `send-welcome-email` | `services.mailer.send(email, "Welcome aboard")`, with the `email` from the payload |
| `resize-image` | `services.images.resize(imageId, width)`, with the values from the payload |
| `purge-cache` | `services.cache.purge(prefix)`, with the `prefix` from the payload |

## Retry limits: `src/retry.ts`

Export `maxAttempts(name)`, which the scheduler calls with a job's name (`job.name`) to learn how many attempts that job gets in total before it is given up:

| Job | Attempts |
| --- | --- |
| `send-welcome-email` | 5 |
| `resize-image` | 3 |
| `purge-cache` | 1 |

## Dashboard counts: `src/dashboard.ts`

Export `countByName(jobs)`. It takes an array of jobs, such as the one `queue.all()` returns, and returns a plain object with one property for every job name, holding how many of the given jobs have that name. A job name with no jobs is present with the count `0`, so the dashboard always shows every job.

## Scope

Export `runJob`, `maxAttempts` and `countByName` from `src/index.ts`, next to what it already exports, and add tests for them under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not change `contracts/jobs.ts`, `package.json` or `tsconfig.json`, and do not add dependencies. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
