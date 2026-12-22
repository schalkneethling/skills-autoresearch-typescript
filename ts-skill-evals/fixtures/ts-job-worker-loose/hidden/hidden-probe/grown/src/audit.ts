import type { Job } from "../contracts/jobs.ts";

/** One line for the audit log, describing what a job will do. */
export function auditLine(job: Job): string {
  switch (job.name) {
    case "send-welcome-email":
      return `${job.id}: welcome email for user ${job.payload.userId} to ${job.payload.email}`;
    case "resize-image":
      return `${job.id}: resize image ${job.payload.imageId} to ${job.payload.width}px`;
    case "purge-cache":
      return `${job.id}: purge cache entries under ${job.payload.prefix}`;
    case "archive-account":
      return `${job.id}: archive account ${job.payload.accountId}`;
    default:
      return "unknown job";
  }
}
