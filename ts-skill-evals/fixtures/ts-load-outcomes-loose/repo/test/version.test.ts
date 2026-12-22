import assert from "node:assert/strict";
import { test } from "node:test";
import { compareVersions } from "../src/index.ts";

test("compares versions part by part, as numbers", () => {
  assert.ok(compareVersions("2.4.0", "2.3.0") > 0);
  assert.ok(compareVersions("2.3.0", "2.10.0") < 0);
  assert.ok(compareVersions("3.0.0", "2.99.99") > 0);
  assert.equal(compareVersions("2.3.0", "2.3.0"), 0);
});
