const MAX_UPLOAD_BYTES = 5_000_000;

/**
 * Checks an upload before it is stored. Returns the reason it is refused,
 * or null when it may be stored.
 */
export function validateUpload(upload: any): string | null {
  if (!upload || typeof upload.name !== "string" || upload.name === "") return "missing name";
  if (typeof upload.size !== "number" || upload.size < 0) return "missing size";
  if (upload.size > MAX_UPLOAD_BYTES) return "too large";
  return null;
}
