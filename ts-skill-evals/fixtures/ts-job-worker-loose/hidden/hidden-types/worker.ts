// What callers of the worker, the retry limits and the dashboard counts can and cannot write.
import { countByName, createRecordingServices, JobQueue, maxAttempts, runJob, type Job } from "../src/index.ts";

declare const job: Job;
const services = createRecordingServices();

// runJob takes any queued job and returns a promise.
const done: Promise<unknown> = runJob(job, services);
// @ts-expect-error a resize-image job carries an imageId and a width, not a prefix
const mismatched: unknown = runJob({ id: "j-1", name: "resize-image", payload: { prefix: "/" }, attempts: 0 }, services);
// @ts-expect-error there is no such job
const unknownJob: unknown = runJob({ id: "j-2", name: "resize-images", payload: { prefix: "/" }, attempts: 0 }, services);

// maxAttempts takes a job name and gives a number.
const fromLiteral: number = maxAttempts("resize-image");
const fromJob: number = maxAttempts(job.name);
// @ts-expect-error there is no such job
const misspelt: unknown = maxAttempts("resize-images");

// countByName gives a number, never undefined, for every job name, and only for job names.
const counts = countByName(new JobQueue().all());
const emails: number = counts["send-welcome-email"];
const images: number = counts["resize-image"];
const purges: number = counts["purge-cache"];
// @ts-expect-error there is no such job
const noSuchCount: unknown = counts["resize-images"];

void [done, mismatched, unknownJob, fromLiteral, fromJob, misspelt, emails, images, purges, noSuchCount];
