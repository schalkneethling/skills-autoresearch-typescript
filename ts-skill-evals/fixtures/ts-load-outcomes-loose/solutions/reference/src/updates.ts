import type { Transport } from "./transport.ts";
import { UPDATE_MANIFEST_URL } from "./urls.ts";
import { compareVersions, VERSION } from "./version.ts";

/** The latest release, as the release server describes it. */
export interface Manifest {
  /** Three whole numbers separated by dots, such as `"2.4.0"`. */
  readonly version: string;
  /** Where to download the release; always an `https://` URL. */
  readonly download: string;
}

/** How loading the manifest went. Check `ok`, then `error`, before reading anything else. */
export type ManifestResult =
  | { readonly ok: true; readonly manifest: Manifest }
  | { readonly ok: false; readonly error: "offline" }
  | { readonly ok: false; readonly error: "http"; readonly status: number }
  | { readonly ok: false; readonly error: "invalid" };

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

/** Returns the manifest in a response body, or undefined when the body is not a valid manifest. */
function parseManifest(body: string): Manifest | undefined {
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return undefined;
  }
  if (typeof value !== "object" || value === null) return undefined;
  const version: unknown = "version" in value ? value.version : undefined;
  const download: unknown = "download" in value ? value.download : undefined;
  if (typeof version !== "string" || !VERSION_PATTERN.test(version)) return undefined;
  if (typeof download !== "string" || !download.startsWith("https://")) return undefined;
  return { version, download };
}

/** Loads the latest release's manifest. Never rejects: every way it can go is a ManifestResult. */
export async function loadManifest(transport: Transport): Promise<ManifestResult> {
  let response: { status: unknown; body: unknown };
  try {
    response = await transport(UPDATE_MANIFEST_URL);
  } catch {
    return { ok: false, error: "offline" };
  }
  if (response.status !== 200) return { ok: false, error: "http", status: Number(response.status) };
  const manifest = typeof response.body === "string" ? parseManifest(response.body) : undefined;
  return manifest === undefined ? { ok: false, error: "invalid" } : { ok: true, manifest };
}

/** A failure worth telling people about: the release server answered, but not with a usable manifest. */
export type ReportedFailure = Extract<ManifestResult, { error: "http" | "invalid" }>;

/** The text that explains a reported failure. */
export function failureNotice(result: ReportedFailure): string {
  return result.error === "http"
    ? `Could not check for updates: the release server answered with status ${result.status}.`
    : "Could not check for updates: the release server sent a manifest this version cannot read.";
}

/** The text to print about updates after a command, or null when there is nothing to say. */
export function updateNotice(result: ManifestResult, currentVersion: string = VERSION): string | null {
  if (!result.ok) return result.error === "offline" ? null : failureNotice(result);
  const { version, download } = result.manifest;
  return compareVersions(version, currentVersion) > 0
    ? `dotsync ${version} is available. Download it from ${download}`
    : null;
}
