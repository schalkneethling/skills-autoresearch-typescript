/**
 * Fills in the `:name` segments of a route pattern, encoding each value.
 * `buildPath("/users/:userId", { userId: "a b" })` returns `/users/a%20b`.
 */
export function buildPath(pattern: string, params: Record<string, string>): string {
  return pattern
    .split("/")
    .map((segment) => {
      if (!segment.startsWith(":")) return segment;
      const value = params[segment.slice(1)];
      if (value === undefined) throw new TypeError(`buildPath: no value for ${segment} in ${pattern}`);
      return encodeURIComponent(value);
    })
    .join("/");
}
