# job-worker

Background jobs for the API service. The API service enqueues jobs; this repository holds the queue and, eventually, the code that runs them.

| File | What it holds |
| --- | --- |
| `contracts/jobs.ts` | Every job and its payload. Owned by the API service; copied here unchanged. |
| `src/queue.ts` | The in-memory queue and each job's priority |
| `src/audit.ts` | The audit log line for each job |
| `src/metrics.ts` | Counters for the operations dashboard |
| `src/services.ts` | The mailer, image store and cache that jobs use, and recording fakes for tests |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
