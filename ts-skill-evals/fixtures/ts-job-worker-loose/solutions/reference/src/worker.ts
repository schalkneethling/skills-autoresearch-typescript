import type { Job } from "../contracts/jobs.ts";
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
    default: {
      // Every job in contracts/jobs.ts needs a case above. When the API service adds one,
      // `job` is no longer `never` here and this line stops compiling.
      const unhandled: never = job;
      throw new Error(`no worker for job ${JSON.stringify(unhandled)}`);
    }
  }
}
