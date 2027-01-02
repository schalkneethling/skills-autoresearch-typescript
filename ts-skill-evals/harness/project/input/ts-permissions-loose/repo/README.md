# team-docs

The document service of a team workspace. It has no HTTP server of its own: the host process signs the member in, calls a handler from `src/handlers.ts`, and sends back the `Response` it returns.

| File | What it holds |
| --- | --- |
| `src/permissions.ts` | Every resource and its actions, and what each role may do |
| `src/members.ts` | The workspace's members and their roles |
| `src/documents.ts` | The document store |
| `src/handlers.ts` | What the service answers for each request |
| `src/http.ts` | The response shape, and small response helpers |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
