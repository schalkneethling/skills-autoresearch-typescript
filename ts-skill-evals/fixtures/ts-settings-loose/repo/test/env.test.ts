import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultFor, envFlag, readEnv, settingNames } from "../src/index.ts";

test("reads environment variables, treating empty ones as unset", () => {
  process.env["MEDIA_TEST_VALUE"] = "x";
  assert.equal(readEnv("MEDIA_TEST_VALUE"), "x");
  process.env["MEDIA_TEST_VALUE"] = "";
  assert.equal(readEnv("MEDIA_TEST_VALUE"), undefined);
});

test("converts a flag to the type of its fallback", () => {
  process.env["MEDIA_TEST_PORT"] = "9000";
  assert.equal(envFlag("MEDIA_TEST_PORT", 8080), 9000);
  process.env["MEDIA_TEST_DEBUG"] = "1";
  assert.equal(envFlag("MEDIA_TEST_DEBUG", false), true);
  assert.equal(envFlag("MEDIA_TEST_MISSING", "fallback"), "fallback");
});

test("lists every setting with its default", () => {
  assert.ok(settingNames().includes("ui.theme"));
  assert.equal(defaultFor("ui.pageSize"), 20);
  assert.equal(defaultFor("mail.enabled"), true);
  assert.equal(defaultFor("nope"), undefined);
});
