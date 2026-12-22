import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkUpdateCommand,
  loadManifest,
  pluginsCommand,
  type Transport,
  UPDATE_MANIFEST_URL,
  updateNotice,
  VERSION,
} from "../src/index.ts";

/** A transport that answers every request the same way and records the URLs it was asked for. */
function answering(status: number, body: string): Transport & { urls: string[] } {
  const urls: string[] = [];
  const transport = async (url: string) => {
    urls.push(url);
    return { status, body };
  };
  return Object.assign(transport, { urls });
}

const offline: Transport = async () => {
  throw new Error("getaddrinfo ENOTFOUND dotsync.example.com");
};

const DOWNLOAD = "https://dotsync.example.com/releases/2.4.0.tar.gz";
const manifestBody = (fields: object) => JSON.stringify(fields);
const latest = manifestBody({ version: "2.4.0", download: DOWNLOAD });

test("asks for the update manifest once", async () => {
  const transport = answering(200, latest);
  await loadManifest(transport);
  assert.deepEqual(transport.urls, [UPDATE_MANIFEST_URL]);
});

test("a valid manifest loads, with only version and download", async () => {
  assert.deepEqual(await loadManifest(answering(200, latest)), {
    ok: true,
    manifest: { version: "2.4.0", download: DOWNLOAD },
  });
  const extra = manifestBody({ version: "10.0.12", download: DOWNLOAD, notes: "Faster sync", size: 120 });
  assert.deepEqual(await loadManifest(answering(200, extra)), {
    ok: true,
    manifest: { version: "10.0.12", download: DOWNLOAD },
  });
});

test("an unreachable server resolves as offline instead of rejecting", async () => {
  assert.deepEqual(await loadManifest(offline), { ok: false, error: "offline" });
});

test("any status other than 200 is an http failure with that status, whatever the body", async () => {
  for (const status of [201, 204, 301, 304, 404, 500, 503]) {
    assert.deepEqual(await loadManifest(answering(status, latest)), { ok: false, error: "http", status }, String(status));
  }
});

test("a body that is not a valid manifest is invalid", async () => {
  const bodies = [
    "",
    "not json",
    "{",
    "null",
    "[]",
    '"2.4.0"',
    "42",
    manifestBody({ download: DOWNLOAD }),
    manifestBody({ version: "2.4.0" }),
    manifestBody({ version: 240, download: DOWNLOAD }),
    manifestBody({ version: "2.4", download: DOWNLOAD }),
    manifestBody({ version: "2.4.0.1", download: DOWNLOAD }),
    manifestBody({ version: "v2.4.0", download: DOWNLOAD }),
    manifestBody({ version: "2.x.0", download: DOWNLOAD }),
    manifestBody({ version: "2.4.0", download: "http://dotsync.example.com/2.4.0.tar.gz" }),
    manifestBody({ version: "2.4.0", download: "dotsync.example.com/2.4.0.tar.gz" }),
    manifestBody({ version: "2.4.0", download: 7 }),
    manifestBody({ version: "2.4.0", download: null }),
  ];
  for (const body of bodies) {
    assert.deepEqual(await loadManifest(answering(200, body)), { ok: false, error: "invalid" }, body);
  }
});

test("the notice announces only a newer version", async () => {
  const loaded = await loadManifest(answering(200, latest));
  assert.equal(updateNotice(loaded, "2.3.0"), `dotsync 2.4.0 is available. Download it from ${DOWNLOAD}`);
  assert.equal(updateNotice(loaded, "2.3.9"), `dotsync 2.4.0 is available. Download it from ${DOWNLOAD}`);
  assert.equal(updateNotice(loaded, "2.4.0"), null);
  assert.equal(updateNotice(loaded, "2.10.0"), null);
});

test("the notice compares with this build's version by default", async () => {
  const newer = await loadManifest(answering(200, manifestBody({ version: "99.0.0", download: DOWNLOAD })));
  assert.equal(updateNotice(newer), `dotsync 99.0.0 is available. Download it from ${DOWNLOAD}`);
  const same = await loadManifest(answering(200, manifestBody({ version: VERSION, download: DOWNLOAD })));
  assert.equal(updateNotice(same), null);
});

test("the notice stays quiet offline and explains the other failures", async () => {
  assert.equal(updateNotice(await loadManifest(offline)), null);
  assert.equal(
    updateNotice(await loadManifest(answering(503, ""))),
    "Could not check for updates: the release server answered with status 503.",
  );
  assert.equal(
    updateNotice(await loadManifest(answering(200, "<html>"))),
    "Could not check for updates: the release server sent a manifest this version cannot read.",
  );
});

test("check-update answers each outcome", async () => {
  assert.deepEqual(await checkUpdateCommand(answering(200, latest), "2.3.0"), {
    exitCode: 0,
    output: `dotsync 2.4.0 is available. Download it from ${DOWNLOAD}`,
  });
  assert.deepEqual(await checkUpdateCommand(answering(200, latest), "2.4.0"), {
    exitCode: 0,
    output: "dotsync 2.4.0 is up to date.",
  });
  assert.deepEqual(await checkUpdateCommand(answering(200, latest), "3.0.0"), {
    exitCode: 0,
    output: "dotsync 3.0.0 is up to date.",
  });
  assert.deepEqual(await checkUpdateCommand(offline, "2.3.0"), {
    exitCode: 1,
    output: "Could not reach the release server.",
  });
  assert.deepEqual(await checkUpdateCommand(answering(404, ""), "2.3.0"), {
    exitCode: 1,
    output: "Could not check for updates: the release server answered with status 404.",
  });
  assert.deepEqual(await checkUpdateCommand(answering(200, "{}"), "2.3.0"), {
    exitCode: 1,
    output: "Could not check for updates: the release server sent a manifest this version cannot read.",
  });
});

test("check-update compares with this build's version by default", async () => {
  const same = answering(200, manifestBody({ version: VERSION, download: DOWNLOAD }));
  assert.deepEqual(await checkUpdateCommand(same), { exitCode: 0, output: `dotsync ${VERSION} is up to date.` });
});

test("the plugins command still works", async () => {
  const index = JSON.stringify({ plugins: [{ name: "git" }] });
  assert.deepEqual(await pluginsCommand(answering(200, index)), { exitCode: 0, output: "git" });
});
