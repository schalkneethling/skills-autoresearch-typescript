import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { FixtureError, parseFixture } from "./fixture.ts";

const examplePath = join(import.meta.dirname, "..", "fixtures", "eng-external-json", "fixture.json");

async function example(): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(examplePath, "utf8")) as Record<string, unknown>;
}

test("accepts the worked example", async () => {
  const fixture = parseFixture(await example());
  assert.equal(fixture.id, "eng-external-json");
  assert.deepEqual(fixture.checks.map((check) => check.id), ["typecheck", "public-tests", "hidden-tests", "hidden-types"]);
});

test("rejects a check that no known-bad solution fails", async () => {
  const raw = await example();
  const broken = (raw["broken"] as { expectFail: string[] }[]).filter((item) => !item.expectFail.includes("hidden-types"));
  assert.throws(() => parseFixture({ ...raw, broken }), {
    name: "FixtureError",
    message: /missing for: .*hidden-types/
  });
});

test("rejects a reference solution that expects failures", async () => {
  const raw = await example();
  const reference = { overlay: "solutions/reference", expectFail: ["typecheck"], note: "x" };
  assert.throws(() => parseFixture({ ...raw, reference }), /reference\.expectFail must be empty/);
});

test("rejects a control that names a check the fixture does not have", async () => {
  const raw = await example();
  const broken = [...(raw["broken"] as unknown[]), { overlay: "solutions/x", expectFail: ["lint"], note: "x" }];
  assert.throws(() => parseFixture({ ...raw, broken }), /unknown check: lint/);
});

test("rejects a check that takes the reserved write-scope id", async () => {
  const raw = await example();
  const checks = [
    ...(raw["checks"] as unknown[]),
    { id: "write-scope", proves: "x", command: ["true"], visibility: "public", timeoutSeconds: 1 }
  ];
  assert.throws(() => parseFixture({ ...raw, checks }), /write-scope is reserved/);
});

test("names the field when a value has the wrong type", () => {
  assert.throws(() => parseFixture({ checks: [{ id: 7 }] }), (error: unknown) => {
    return error instanceof FixtureError && /checks\[0\]/.test(error.message);
  });
});

test("a fixture is in the train split unless it says test", async () => {
  const raw = await example();
  assert.equal(parseFixture(raw).split, "train");
  assert.equal(parseFixture({ ...raw, split: "test" }).split, "test");
  assert.throws(() => parseFixture({ ...raw, split: "held-out" }), { name: "FixtureError", message: /split must be one of: train, test/ });
});
