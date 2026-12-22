import assert from "node:assert/strict";
import { test } from "node:test";
import { contamination, parseStream, withProbeCost, type ClaudeInit } from "./claude.ts";

// Field names below are the ones Claude Code 2.1.346 printed for `--output-format stream-json --verbose`.
const initEvent = {
  type: "system",
  subtype: "init",
  model: "claude-haiku-5-5",
  output_style: "default",
  skills: ["debug", "verify"],
  plugins: [{ name: "cc-plugin-privacy", path: "builtin", source: "cc-plugin-privacy@builtin" }],
  mcp_servers: []
};
const resultEvent = {
  type: "result",
  subtype: "success",
  is_error: false,
  num_turns: 3,
  result: "done",
  total_cost_usd: 0.12,
  permission_denials: [{}],
  modelUsage: {
    "claude-haiku-5-5": { inputTokens: 2, outputTokens: 40, cacheReadInputTokens: 600, cacheCreationInputTokens: 3000 }
  }
};
const lines = (...events: unknown[]) => events.map((event) => JSON.stringify(event)).join("\n");

test("reads what was loaded and what the run cost", () => {
  const stream = parseStream(lines(initEvent, { type: "assistant" }, resultEvent));
  assert.deepEqual(stream.init, {
    model: "claude-haiku-5-5",
    outputStyle: "default",
    skills: ["debug", "verify"],
    pluginSources: ["cc-plugin-privacy@builtin"],
    mcpServers: 0
  });
  assert.deepEqual(stream.result, {
    isError: false,
    text: "done",
    usage: { inputTokens: 3602, outputTokens: 40, costUsd: 0.12, turns: 3 },
    permissionDenials: 1
  });
});

test("trusts is_error over a subtype that says success", () => {
  const signedOut = { ...resultEvent, is_error: true, result: "Not logged in · Please run /login" };
  assert.equal(parseStream(lines(initEvent, signedOut)).result?.isError, true);
});

test("ignores lines that are not JSON and reports missing events as null", () => {
  assert.deepEqual(parseStream("warning: something\n\n"), { init: null, result: null });
});

const clean: ClaudeInit = {
  model: "m",
  outputStyle: "default",
  skills: ["debug", "verify"],
  pluginSources: ["cc-plugin-privacy@builtin"],
  mcpServers: 0
};

test("a clean start-up has no contamination", () => {
  assert.deepEqual(contamination(clean, ["debug", "verify"], []), []);
});

test("flags the user's output style, plugins, servers and skills", () => {
  const dirty: ClaudeInit = {
    ...clean,
    outputStyle: "Concise",
    pluginSources: ["cc-plugin-privacy@builtin", "context7@claude-plugins-official"],
    mcpServers: 2,
    skills: ["debug", "verify", "humanizer"]
  };
  assert.equal(contamination(dirty, ["debug", "verify"], []).length, 4);
});

test("requires exactly the arm's skills to be added", () => {
  const withArm = { ...clean, skills: ["debug", "verify", "typescript-strict"] };
  assert.deepEqual(contamination(withArm, ["debug", "verify"], ["typescript-strict"]), []);
  assert.equal(contamination(clean, ["debug", "verify"], ["typescript-strict"]).length, 1);
});

test("names the result subtype when an error carries no message", () => {
  const { result: _message, ...withoutMessage } = resultEvent;
  const silent = { ...withoutMessage, is_error: true, subtype: "error_max_budget_usd" };
  assert.equal(parseStream(lines(initEvent, silent)).result?.text, "(no message; result subtype: error_max_budget_usd)");
});

test("records the probe's cost beside the run's own cost", () => {
  assert.deepEqual(withProbeCost({ costUsd: 0.4 }, 0.03), { costUsd: 0.4, probeCostUsd: 0.03 });
  // A blocked run has no cost of its own, but its probe was still paid for.
  assert.deepEqual(withProbeCost({}, 0.03), { probeCostUsd: 0.03 });
  assert.deepEqual(withProbeCost({ costUsd: 0.4 }, undefined), { costUsd: 0.4 });
});
