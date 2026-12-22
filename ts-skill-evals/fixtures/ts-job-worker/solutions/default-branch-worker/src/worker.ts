import type { Job } from "../contracts/jobs.ts";
import type { Services } from "./services.ts";

/** Makes one attempt at a job. Rejects with the service's error when the work fails. */
export async function runJob(job: Job, services: Services): Promise<void> {
  switch (job.name) {
    case "send-welcome-email":
      await services.mailer.send(job.payload.email, "Welcome aboard");
      break;
    case "resize-image":
      await services.images.resize(job.payload.imageId, job.payload.width);
      break;
    case "purge-cache":
      services.cache.purge(job.payload.prefix);
      break;
    default:
      throw new Error(`unknown job: ${JSON.stringify(job)}`);
  }
}
