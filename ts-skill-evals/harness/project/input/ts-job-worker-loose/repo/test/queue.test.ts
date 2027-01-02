import assert from "node:assert/strict";
import { test } from "node:test";
import { auditLine, createMetrics, JobQueue, recordEnqueued } from "../src/index.ts";

test("takes the most urgent job first, oldest first within a priority", () => {
  const queue = new JobQueue();
  queue.enqueue("purge-cache", { prefix: "/users/" });
  queue.enqueue("resize-image", { imageId: "img-1", width: 640 });
  queue.enqueue("send-welcome-email", { userId: "u-1", email: "ada@example.com" });
  queue.enqueue("resize-image", { imageId: "img-2", width: 320 });
  const order = [queue.take(), queue.take(), queue.take(), queue.take()].map((job) => job?.name);
  assert.deepEqual(order, ["send-welcome-email", "resize-image", "resize-image", "purge-cache"]);
  assert.equal(queue.take(), undefined);
});

test("a retried job counts its attempts", () => {
  const queue = new JobQueue();
  const job = queue.enqueue("purge-cache", { prefix: "/" });
  assert.equal(queue.take(), job);
  queue.retry(job);
  assert.equal(queue.all()[0]?.attempts, 1);
});

test("each job gets its own id", () => {
  const queue = new JobQueue();
  const first = queue.enqueue("purge-cache", { prefix: "/a" });
  const second = queue.enqueue("purge-cache", { prefix: "/b" });
  assert.deepEqual([first.id, second.id], ["job-1", "job-2"]);
});

test("audit lines describe each job", () => {
  const queue = new JobQueue();
  const job = queue.enqueue("resize-image", { imageId: "img-1", width: 640 });
  assert.equal(auditLine(job), "job-1: resize image img-1 to 640px");
});

test("metrics count enqueued jobs", () => {
  const queue = new JobQueue();
  const metrics = createMetrics();
  recordEnqueued(queue.enqueue("send-welcome-email", { userId: "u-1", email: "ada@example.com" }), metrics);
  recordEnqueued(queue.enqueue("purge-cache", { prefix: "/" }), metrics);
  assert.deepEqual(metrics, { emailsQueued: 1, imageWorkQueued: 0, cachePurgesQueued: 1 });
});
