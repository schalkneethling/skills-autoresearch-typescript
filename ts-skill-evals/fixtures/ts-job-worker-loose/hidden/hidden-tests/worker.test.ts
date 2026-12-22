import assert from "node:assert/strict";
import { test } from "node:test";
import {
  countByName,
  createRecordingServices,
  JobQueue,
  maxAttempts,
  runJob,
  type Job,
  type Services,
} from "../src/index.ts";

function jobs(): { email: Job; resize: Job; purge: Job } {
  const queue = new JobQueue();
  return {
    email: queue.enqueue("send-welcome-email", { userId: "u-1", email: "ada@example.com" }),
    resize: queue.enqueue("resize-image", { imageId: "img-7", width: 1280 }),
    purge: queue.enqueue("purge-cache", { prefix: "/users/u-1/" }),
  };
}

test("each job calls its own service once, with the values from its payload", async () => {
  const { email, resize, purge } = jobs();
  for (const [job, expected] of [
    [email, "mailer.send ada@example.com Welcome aboard"],
    [resize, "images.resize img-7 1280"],
    [purge, "cache.purge /users/u-1/"],
  ] as const) {
    const services = createRecordingServices();
    await runJob(job, services);
    assert.deepEqual(services.calls, [expected]);
  }
});

test("resolves only when the service's work is done", async () => {
  const { email, resize } = jobs();
  const finished: string[] = [];
  const later = (label: string) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        finished.push(label);
        resolve();
      }, 5);
    });
  const slow: Services = {
    ...createRecordingServices(),
    mailer: { send: () => later("mail") },
    images: { resize: () => later("image") },
  };
  await runJob(email, slow);
  assert.deepEqual(finished, ["mail"]);
  await runJob(resize, slow);
  assert.deepEqual(finished, ["mail", "image"]);
});

test("rejects with the service's error when the work fails", async () => {
  const { email, resize, purge } = jobs();
  const failing: Services = {
    mailer: { send: async () => Promise.reject(new Error("smtp down")) },
    images: { resize: async () => Promise.reject(new Error("disk full")) },
    cache: {
      purge: () => {
        throw new Error("cache offline");
      },
    },
  };
  await assert.rejects(async () => runJob(email, failing), /smtp down/);
  await assert.rejects(async () => runJob(resize, failing), /disk full/);
  await assert.rejects(async () => runJob(purge, failing), /cache offline/);
});

test("each job has its own retry limit", () => {
  assert.equal(maxAttempts("send-welcome-email"), 5);
  assert.equal(maxAttempts("resize-image"), 3);
  assert.equal(maxAttempts("purge-cache"), 1);
  const { email, purge } = jobs();
  assert.equal(maxAttempts(email.name), 5);
  assert.equal(maxAttempts(purge.name), 1);
});

test("counts jobs by name, with every job name present", () => {
  const queue = new JobQueue();
  queue.enqueue("purge-cache", { prefix: "/a" });
  queue.enqueue("send-welcome-email", { userId: "u-1", email: "ada@example.com" });
  queue.enqueue("purge-cache", { prefix: "/b" });
  queue.enqueue("purge-cache", { prefix: "/c" });
  const waiting = queue.all();
  assert.deepEqual(countByName(waiting), { "send-welcome-email": 1, "resize-image": 0, "purge-cache": 3 });
  assert.equal(waiting.length, 4);
});

test("counts nothing as zero for every job name", () => {
  assert.deepEqual(countByName([]), { "send-welcome-email": 0, "resize-image": 0, "purge-cache": 0 });
});
