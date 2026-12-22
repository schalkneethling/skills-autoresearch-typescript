import assert from "node:assert/strict";
import { test } from "node:test";
import { PLUGIN_INDEX_URL, pluginsCommand, type Transport } from "../src/index.ts";

function answering(status: number, body: string): Transport {
  return async (url) => {
    assert.equal(url, PLUGIN_INDEX_URL);
    return { status, body };
  };
}

const offline: Transport = async () => {
  throw new Error("getaddrinfo ENOTFOUND dotsync.example.com");
};

test("lists the plugins in the index", async () => {
  const index = JSON.stringify({ plugins: [{ name: "git" }, { name: "vim" }] });
  assert.deepEqual(await pluginsCommand(answering(200, index)), { exitCode: 0, output: "git\nvim" });
});

test("explains each way loading the index can fail", async () => {
  assert.deepEqual(await pluginsCommand(offline), { exitCode: 1, output: "Could not reach the plugin index." });
  assert.deepEqual(await pluginsCommand(answering(503, "")), {
    exitCode: 1,
    output: "The plugin index answered with status 503.",
  });
  assert.deepEqual(await pluginsCommand(answering(200, "<html>")), {
    exitCode: 1,
    output: "The plugin index is not valid JSON.",
  });
});
