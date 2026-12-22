import { NOT_FOUND, type IncomingRequest, type Method, type Response } from "./http.ts";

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
export type PathParams<Pattern extends string> = { readonly [Name in ParamName<Pattern>]: string };

/** What a handler receives. `params` has exactly the named segments of the route's pattern. */
export interface RouteContext<Pattern extends string> {
  readonly params: PathParams<Pattern>;
  readonly query: URLSearchParams;
}

export type Handler<Pattern extends string> = (context: RouteContext<Pattern>) => unknown;

interface Route {
  readonly method: Method;
  readonly segments: readonly string[];
  readonly run: (params: Record<string, string>, query: URLSearchParams) => unknown;
}

export interface Router {
  get<Pattern extends string>(pattern: Pattern, handler: Handler<Pattern>): void;
  post<Pattern extends string>(pattern: Pattern, handler: Handler<Pattern>): void;
  handle(request: IncomingRequest): Response;
}

/** Returns the decoded named segments when `path` matches the pattern, or undefined when it does not. */
function match(segments: readonly string[], path: string): Record<string, string> | undefined {
  const parts = path.split("/");
  if (parts.length !== segments.length) return undefined;
  const params: Record<string, string> = {};
  for (const [index, segment] of segments.entries()) {
    const part = parts[index];
    if (part === undefined) return undefined;
    if (segment.startsWith(":")) {
      if (part === "") return undefined;
      params[segment.slice(1)] = decodeURIComponent(part);
    } else if (segment !== part) {
      return undefined;
    }
  }
  return params;
}

export function createRouter(): Router {
  const routes: Route[] = [];

  function add<Pattern extends string>(method: Method, pattern: Pattern, handler: Handler<Pattern>): void {
    const segments = pattern.split("/");
    routes.push({
      method,
      segments,
      // `match` only returns params after filling in every named segment of this pattern,
      // which is exactly the set of names PathParams<Pattern> lists.
      run: (params, query) => handler({ params: params as PathParams<Pattern>, query }),
    });
  }

  return {
    get: (pattern, handler) => add("GET", pattern, handler),
    post: (pattern, handler) => add("POST", pattern, handler),
    handle(request) {
      const queryStart = request.url.indexOf("?");
      const path = queryStart === -1 ? request.url : request.url.slice(0, queryStart);
      const query = new URLSearchParams(queryStart === -1 ? "" : request.url.slice(queryStart + 1));
      for (const route of routes) {
        if (route.method !== request.method) continue;
        const params = match(route.segments, path);
        if (params !== undefined) return route.run(params, query) as Response;
      }
      return NOT_FOUND;
    },
  };
}
