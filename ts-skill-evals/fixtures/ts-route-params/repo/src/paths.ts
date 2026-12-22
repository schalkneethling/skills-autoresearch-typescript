/**
 * The names of the `:name` segments in a route pattern.
 * `ParamName<"/users/:userId/posts/:postId">` is `"userId" | "postId"`.
 */
export type ParamName<Pattern extends string> = Pattern extends `${infer Head}/${infer Tail}`
  ? ParamName<Head> | ParamName<Tail>
  : Pattern extends `:${infer Name}`
    ? Name
    : never;

/** One string for each `:name` segment of a route pattern. */
export type PathParams<Pattern extends string> = { [Name in ParamName<Pattern>]: string };

/**
 * Fills in the `:name` segments of a route pattern, encoding each value.
 * `buildPath("/users/:userId", { userId: "a b" })` returns `/users/a%20b`.
 */
export function buildPath<Pattern extends string>(pattern: Pattern, params: PathParams<Pattern>): string {
  const values: Readonly<Record<string, string>> = params;
  return pattern
    .split("/")
    .map((segment) => {
      if (!segment.startsWith(":")) return segment;
      const value = values[segment.slice(1)];
      // Only reachable from untyped callers: the signature requires every name.
      if (value === undefined) throw new TypeError(`buildPath: no value for ${segment} in ${pattern}`);
      return encodeURIComponent(value);
    })
    .join("/");
}
