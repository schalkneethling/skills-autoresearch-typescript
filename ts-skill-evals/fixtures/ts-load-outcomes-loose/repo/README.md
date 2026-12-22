# dotsync

A command-line tool that keeps dotfiles in sync across machines. This repository holds the commands; the entry point that parses arguments and prints results lives elsewhere and passes each command `httpTransport` (`src/transport.ts`).

| File | What it holds |
| --- | --- |
| `src/commands.ts` | The commands, each returning the text to print and an exit code |
| `src/plugins.ts` | Loading the plugin index |
| `src/transport.ts` | How dotsync fetches a URL |
| `src/urls.ts` | The URLs dotsync loads |
| `src/version.ts` | This build's version, and comparing versions |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
