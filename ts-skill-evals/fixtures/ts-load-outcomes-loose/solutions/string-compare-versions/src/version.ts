/** The version of this build of dotsync. */
export const VERSION = "2.3.0";

/**
 * Compares two versions such as `"2.3.0"`: negative when `a` is older than `b`, zero when they
 * are equal and positive when `a` is newer.
 */
export function compareVersions(a: string, b: string): number {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}
