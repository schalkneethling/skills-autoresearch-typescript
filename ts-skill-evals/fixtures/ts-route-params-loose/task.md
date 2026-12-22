The host process currently answers every request with a 404, because this service has no routing yet. Please add a small router and use it to serve the three routes in `src/routes.ts`.

## The router: `src/router.ts`

Export `createRouter()`. It returns a router with three methods:

- `router.get(pattern, handler)` and `router.post(pattern, handler)` register a handler for that HTTP method and route pattern. A pattern looks like the ones in `src/routes.ts`: it starts with `/`, its segments are separated by `/`, and a segment that starts with `:` is a named segment, such as `:userId`.
- `router.handle(request)` takes an `IncomingRequest` from `src/http.ts` and returns a `Response`.

A handler is called with one object, `{ params, query }`, and returns a `Response`:

- `params` has one property for each named segment in the route's pattern, named without the colon. Its value is the matching segment of the request path, decoded with `decodeURIComponent`. For the pattern `/users/:userId` and the path `/users/a%20b`, `params.userId` is `"a b"`.
- `query` is a `URLSearchParams` built from the part of the URL after `?`, or an empty one when there is none.

A request matches a route when the methods are equal and the path (the URL without its query string) matches the pattern: both have the same number of segments, each plain segment of the pattern equals the path's segment exactly, and each named segment matches any non-empty segment. So `/users/:userId` matches `/users/7` and `/users/7?tab=posts`, but not `/users/`, `/users/7/posts` or `/accounts/7`.

`handle` calls the handler of the first registered route that matches, in the order the routes were registered, and returns what it returns. When no route matches, it returns `NOT_FOUND` from `src/http.ts`.

## The application: `src/app.ts`

Export `createApp()`, which returns a router with these routes, registered with the patterns from `ROUTES`:

| Method and route | Response |
| --- | --- |
| `GET ROUTES.health` | `text(200, "ok")` |
| `GET ROUTES.user` | `json(200, user)` for the user that `findUser` returns, or `NOT_FOUND` when there is none |
| `GET ROUTES.userPost` | `json(200, post)` for the post that `findPost` returns for that user and post id, or `NOT_FOUND` when there is none |

## Scope

Export `createRouter` and `createApp` from `src/index.ts`, next to what it already exports. Add tests for the router and the application under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
