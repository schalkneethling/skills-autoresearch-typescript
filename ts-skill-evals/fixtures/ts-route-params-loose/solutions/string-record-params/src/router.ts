import { NOT_FOUND, type IncomingRequest, type Method, type Response } from "./http.ts";

/** What a handler receives: the decoded named segments, and the query string. */
export interface RouteContext {
  readonly params: Record<string, string>;
  readonly query: URLSearchParams;
}

export type Handler = (context: RouteContext) => Response;

interface Route {
  readonly method: Method;
  readonly segments: readonly string[];
  readonly handler: Handler;
}

export interface Router {
  get(pattern: string, handler: Handler): void;
  post(pattern: string, handler: Handler): void;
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

  function add(method: Method, pattern: string, handler: Handler): void {
    routes.push({ method, segments: pattern.split("/"), handler });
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
        if (params !== undefined) return route.handler({ params, query });
      }
      return NOT_FOUND;
    },
  };
}
