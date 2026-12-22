# profile-service

A small service that serves user profiles and their posts. It has no HTTP server of its own: the host process turns each request into an `IncomingRequest` (`src/http.ts`) and sends back the `Response` the application returns.

| File | What it holds |
| --- | --- |
| `src/routes.ts` | Every route pattern, such as `/users/:userId` |
| `src/paths.ts` | `buildPath`, which fills in a pattern's `:name` segments |
| `src/links.ts` | Links to profiles and posts, built from the shared patterns |
| `src/users.ts` | The user and post data |
| `src/http.ts` | Request and response shapes, and small response helpers |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
