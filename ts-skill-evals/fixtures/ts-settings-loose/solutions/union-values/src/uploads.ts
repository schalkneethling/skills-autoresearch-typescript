import { createSettings, type Settings } from "./store.ts";

/**
 * Checks an upload before it is stored. Returns the reason it is refused,
 * or null when it may be stored.
 */
export function validateUpload(upload: any, settings: Settings = createSettings()): string | null {
  if (!upload || typeof upload.name !== "string" || upload.name === "") return "missing name";
  if (typeof upload.size !== "number" || upload.size < 0) return "missing size";
  if (upload.size > (settings.get("upload.maxBytes") as number)) return "too large";
  return null;
}
