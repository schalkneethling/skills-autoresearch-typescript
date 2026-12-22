import type { Job } from "../contracts/jobs.ts";
import { assertNever } from "./assert-never.ts";
import type { Services } from "./services.ts";

/** Makes one attempt at a job. Rejects with the service's error when the work fails. */
export async function runJob(job: Job, services: Services): Promise<void> {
  switch (job.name) {
    case "send-welcome-email":
      await services.mailer.send(job.payload.email, "Welcome aboard");
      return;
    case "resize-image":
      await services.images.resize(job.payload.imageId, job.payload.width);
      return;
    case "purge-cache":
      services.cache.purge(job.payload.prefix);
      return;
    default:
      assertNever(job);
  }
}
