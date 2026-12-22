import type { Transport } from "./transport.ts";
import { UPDATE_MANIFEST_URL } from "./urls.ts";
import { compareVersions, VERSION } from "./version.ts";

function isValidManifest(data: any): boolean {
  if (!data || typeof data !== "object") return false;
  if (typeof data.version !== "string" || !/^\d+\.\d+\.\d+$/.test(data.version)) return false;
  if (typeof data.download !== "string" || !data.download.startsWith("https://")) return false;
  return true;
}

/**
 * Loads the update manifest. Resolves with `{ ok: true, manifest }`, or with `{ ok: false, error }`,
 * where `error` is `"offline"`, `"http"` (with the `status`) or `"invalid"`.
 */
export async function loadManifest(transport: Transport): Promise<any> {
  let res;
  try {
    res = await transport(UPDATE_MANIFEST_URL);
  } catch {
    return { ok: false, error: "offline" };
  }
  if (res.status !== 200) return { ok: false, error: "http", status: res.status };
  let data;
  try {
    data = JSON.parse(res.body);
  } catch {
    return { ok: false, error: "invalid" };
  }
  if (!isValidManifest(data)) return { ok: false, error: "invalid" };
  return { ok: true, manifest: { version: data.version, download: data.download } };
}

/** The text to print about updates after a command, or null when there is nothing to say. */
export function updateNotice(result: any, currentVersion = VERSION): string | null {
  if (!result.ok) {
    if (result.error === "offline") return null;
    if (result.error === "http") {
      return "Could not check for updates: the release server answered with status " + result.status + ".";
    }
    return "Could not check for updates: the release server sent a manifest this version cannot read.";
  }
  if (compareVersions(result.manifest.version, currentVersion) > 0) {
    return "dotsync " + result.manifest.version + " is available. Download it from " + result.manifest.download;
  }
  return null;
}
