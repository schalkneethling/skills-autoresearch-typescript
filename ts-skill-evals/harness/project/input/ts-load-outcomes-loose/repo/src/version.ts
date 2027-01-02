/** The version of this build of dotsync. */
export const VERSION = "2.3.0";

/**
 * Compares two versions such as `"2.3.0"`: negative when `a` is older than `b`, zero when they
 * are equal and positive when `a` is newer.
 */
export function compareVersions(a: string, b: string): number {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
