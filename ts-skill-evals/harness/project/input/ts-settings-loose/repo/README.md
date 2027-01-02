# media-service

A small service that stores user uploads and sends account email. It has no HTTP server of its own: the host process calls these functions and reads `listenAddress()` to know where to listen.

| File | What it holds |
| --- | --- |
| `src/settings.ts` | Every setting, with its kind and default |
| `src/env.ts` | Reading environment variables |
| `src/config.ts` | Process-wide configuration from the environment |
| `src/uploads.ts` | Checks an upload before it is stored |
| `src/mailer.ts` | The emails the service sends |
| `src/server.ts` | Where the host process listens |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
