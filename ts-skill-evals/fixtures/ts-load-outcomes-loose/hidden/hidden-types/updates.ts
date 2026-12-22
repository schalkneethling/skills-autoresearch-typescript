// What callers of loadManifest and updateNotice can and cannot write. Every result below comes from
// loadManifest itself, or is written as the plain object the task describes, so its type is whatever
// the solution declares; no type the task does not name is imported.
import { loadManifest, updateNotice, type Transport } from "../src/index.ts";

const transport: Transport = async () => ({ status: 200, body: "{}" });

export async function callers(): Promise<void> {
  const result = await loadManifest(transport);

  // The manifest exists only once ok is known to be true.
  // @ts-expect-error result may be a failure, which has no manifest
  const unchecked: string = result.manifest.version;

  if (result.ok) {
    const version: string = result.manifest.version;
    const download: string = result.manifest.download;
    // @ts-expect-error a version is text, not a number
    const versionNumber: number = result.manifest.version;
    // @ts-expect-error the manifest has only version and download
    const notes: unknown = result.manifest.notes;
    void [version, download, versionNumber, notes];
  } else {
    // A status exists only for an http failure.
    // @ts-expect-error result may be offline or invalid, which have no status
    const anyStatus: number = result.status;
    if (result.error === "http") {
      const status: number = result.status;
      void status;
    }
    // @ts-expect-error there are only three ways to fail, and timing out is not one of them
    if (result.error === "timeout") return;
    void anyStatus;
  }
  void unchecked;
}

// Handling ok and each of the three failures covers every outcome, so this needs no final return.
export async function exhaustive(): Promise<string> {
  const result = await loadManifest(transport);
  if (result.ok) return result.manifest.version;
  switch (result.error) {
    case "offline":
      return "offline";
    case "http":
      return `status ${result.status}`;
    case "invalid":
      return "invalid";
  }
}

export async function notices(): Promise<void> {
  // updateNotice takes what loadManifest resolves with, and the failures as the task writes them.
  const fromLoad: string | null = updateNotice(await loadManifest(transport));
  updateNotice({ ok: false, error: "offline" });
  updateNotice({ ok: false, error: "http", status: 503 }, "2.3.0");
  updateNotice({ ok: false, error: "invalid" }, "2.3.0");

  // @ts-expect-error a loaded result carries its manifest
  updateNotice({ ok: true }, "2.3.0");
  // @ts-expect-error an http failure carries its status
  updateNotice({ ok: false, error: "http" }, "2.3.0");
  // @ts-expect-error timing out is not an outcome
  updateNotice({ ok: false, error: "timeout" }, "2.3.0");
  void fromLoad;
}
