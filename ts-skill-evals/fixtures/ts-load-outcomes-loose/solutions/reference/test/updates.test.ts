import assert from "node:assert/strict";
import { test } from "node:test";
import { checkUpdateCommand, loadManifest, type Transport, UPDATE_MANIFEST_URL, updateNotice } from "../src/index.ts";

function answering(status: number, body: string): Transport {
  return async (url) => {
    assert.equal(url, UPDATE_MANIFEST_URL);
    return { status, body };
  };
}

const offline: Transport = async () => {
  throw new Error("getaddrinfo ENOTFOUND dotsync.example.com");
};

const latest = JSON.stringify({ version: "2.4.0", download: "https://dotsync.example.com/2.4.0", notes: "Faster" });

test("loads a valid manifest, keeping only version and download", async () => {
  assert.deepEqual(await loadManifest(answering(200, latest)), {
    ok: true,
    manifest: { version: "2.4.0", download: "https://dotsync.example.com/2.4.0" },
  });
});

test("reports each way loading can fail", async () => {
  assert.deepEqual(await loadManifest(offline), { ok: false, error: "offline" });
  assert.deepEqual(await loadManifest(answering(502, latest)), { ok: false, error: "http", status: 502 });
  assert.deepEqual(await loadManifest(answering(200, "{")), { ok: false, error: "invalid" });
  const insecure = JSON.stringify({ version: "2.4.0", download: "http://dotsync.example.com/2.4.0" });
  assert.deepEqual(await loadManifest(answering(200, insecure)), { ok: false, error: "invalid" });
});

test("the notice speaks only when there is something to say", async () => {
  assert.equal(
    updateNotice(await loadManifest(answering(200, latest)), "2.3.0"),
    "dotsync 2.4.0 is available. Download it from https://dotsync.example.com/2.4.0",
  );
  assert.equal(updateNotice(await loadManifest(answering(200, latest)), "2.4.0"), null);
  assert.equal(updateNotice(await loadManifest(offline)), null);
});

test("check-update reports up to date, newer and failures", async () => {
  assert.deepEqual(await checkUpdateCommand(answering(200, latest), "2.4.0"), {
    exitCode: 0,
    output: "dotsync 2.4.0 is up to date.",
  });
  assert.equal((await checkUpdateCommand(answering(200, latest), "2.3.0")).exitCode, 0);
  assert.deepEqual(await checkUpdateCommand(offline), { exitCode: 1, output: "Could not reach the release server." });
  assert.equal((await checkUpdateCommand(answering(404, ""))).exitCode, 1);
});
