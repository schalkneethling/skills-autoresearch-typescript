import assert from "node:assert/strict";
import { test } from "node:test";
import { childEnv } from "./exec.ts";

const own = { PATH: "/bin", CLAUDE_CODE_OAUTH_TOKEN: "token", ANTHROPIC_API_KEY: "key" };

test("a child process does not receive the runner's credentials by default", () => {
  assert.deepEqual(childEnv(own, {}), { PATH: "/bin" });
});

test("the agent receives the runner's credentials", () => {
  assert.deepEqual(childEnv(own, { inheritCredentials: true }), own);
});

test("extra variables are added to the child's environment", () => {
  assert.deepEqual(childEnv(own, { env: { CLAUDE_CONFIG_DIR: "/tmp/config" } }), {
    PATH: "/bin",
    CLAUDE_CONFIG_DIR: "/tmp/config"
  });
});

test("a child process never inherits Node's test-runner context", () => {
  // With it set, a `node --test` check reports to the outer runner and exits with 0 even when a test fails.
  const inTestRunner = { PATH: "/bin", NODE_TEST_CONTEXT: "child-v8" };
  assert.deepEqual(childEnv(inTestRunner, {}), { PATH: "/bin" });
  assert.deepEqual(childEnv(inTestRunner, { inheritCredentials: true }), { PATH: "/bin" });
});
