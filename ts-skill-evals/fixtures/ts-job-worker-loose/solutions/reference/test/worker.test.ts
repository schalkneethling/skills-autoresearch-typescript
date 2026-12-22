import assert from "node:assert/strict";
import { test } from "node:test";
import { countByName, createRecordingServices, JobQueue, maxAttempts, runJob } from "../src/index.ts";

test("runs each job with its service", async () => {
  const queue = new JobQueue();
  const services = createRecordingServices();
  await runJob(queue.enqueue("send-welcome-email", { userId: "u-1", email: "ada@example.com" }), services);
  await runJob(queue.enqueue("resize-image", { imageId: "img-1", width: 640 }), services);
  await runJob(queue.enqueue("purge-cache", { prefix: "/users/" }), services);
  assert.deepEqual(services.calls, [
    "mailer.send ada@example.com Welcome aboard",
    "images.resize img-1 640",
    "cache.purge /users/",
  ]);
});

test("each job has its own retry limit", () => {
  assert.equal(maxAttempts("send-welcome-email"), 5);
  assert.equal(maxAttempts("resize-image"), 3);
  assert.equal(maxAttempts("purge-cache"), 1);
});

test("counts waiting jobs by name, with zero for names that have none", () => {
  const queue = new JobQueue();
  queue.enqueue("resize-image", { imageId: "img-1", width: 640 });
  queue.enqueue("resize-image", { imageId: "img-2", width: 320 });
  assert.deepEqual(countByName(queue.all()), { "send-welcome-email": 0, "resize-image": 2, "purge-cache": 0 });
});
