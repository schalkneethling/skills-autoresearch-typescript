import { NOT_FOUND, type IncomingRequest, type Response } from "./http.ts";

export type Handler = (ctx: { params: Record<string, string>; query: URLSearchParams }) => Response;

export interface RouteContext {
  params: Record<string, string>;
  query: URLSearchParams;
}

interface Route {
  method: string;
  pattern: string;
  handler: Handler;
}

export interface Router {
  get(pattern: string, handler: Handler): void;
  post(pattern: string, handler: Handler): void;
  handle(request: IncomingRequest): Response;
}

function matchPath(pattern: string, path: string): Record<string, string> | null {
  const patternParts = pattern.split("/");
  const pathParts = path.split("/");
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i]!;
    const pathPart = pathParts[i]!;
    if (patternPart.startsWith(":")) {
      if (!pathPart) return null;
      params[patternPart.slice(1)] = decodeURIComponent(pathPart);
    } else if (patternPart !== pathPart) {
      return null;
    }
  }
  return params;
}

export function createRouter(): Router {
  const routes: Route[] = [];

  return {
    get(pattern, handler) {
      routes.push({ method: "GET", pattern, handler });
    },
    post(pattern, handler) {
      routes.push({ method: "POST", pattern, handler });
    },
    handle(request) {
      const [path, search] = request.url.split("?");
      for (const route of routes) {
        if (route.method !== request.method) continue;
        const params = matchPath(route.pattern, path!);
        if (params) return route.handler({ params, query: new URLSearchParams(search ?? "") });
      }
      return NOT_FOUND;
    },
  };
}
