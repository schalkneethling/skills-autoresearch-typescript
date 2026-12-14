# ts-skill-evals

Runs a coding agent against small TypeScript repositories and decides, with commands only, whether its change is correct. No model judges anything.

The first use is a failure log: what does an agent with no extra guidance get wrong in TypeScript? That log decides which skills are worth writing. Later, the same fixtures compare an agent with a skill against the same agent without it.

## Commands

```bash
npm run check
```

Type-checks the runner, runs its unit tests, and proves every fixture's checks. Calls no model and costs nothing.

```bash
node runner/cli.ts controls eng-external-json
```

Proves one fixture: the untouched repository must fail, the reference solution must pass, and each known-bad solution must fail exactly the checks it names.

```bash
npm run agent -- --all --model sonnet --max-budget-usd 1
```

Runs Claude Code on every fixture. The `agent` script wraps `node runner/cli.ts run` in `varlock run`, which reads the sign-in token from 1Password and sets it for that one command. **This spends money.** It prints the most it can spend before it starts. `--model` is required so a run never depends on a default. Other options: `--arm`, `--effort`, `--runs`, `--timeout-seconds`.

```bash
node runner/cli.ts report
```

Writes `results/failure-log.md` from every recorded run.

## How a run is judged

```
copy repo/ (+ arm files) → commit → setup → agent works → capture diff → copy hidden/ → run checks
```

| Verdict | Meaning |
| --- | --- |
| `pass` | Every check passed and every changed file is inside the fixture's allowed paths. |
| `fail` | A check failed, or the agent changed a file outside the allowed paths. |
| `blocked` | No verdict. The agent never ran, the run was not clean, or a check could not start. Never counted as an agent failure. |

Each run writes `results/<run-id>/record.json`, the agent's change as `change.patch`, and the agent's raw output. `results/runs.jsonl` holds one line per run.

## Arms

An arm is the guidance the agent has. `none` is the agent alone. Any other arm is a directory `arms/<name>/` whose files are copied into the repository before the base commit; skills go in `arms/<name>/.claude/skills/<skill>/SKILL.md`.

## Keeping your own Claude Code setup out of a run

Your Claude Code configuration adds your output style, plugins and skills to every session, which would change what is being measured. Claude Code's `--safe-mode` does not remove them (tested on 2.1.346: the output style and plugins were still reported at start-up). So each run points `CLAUDE_CONFIG_DIR` at a new, empty directory.

The runner then reads what Claude Code reports at start-up and refuses the run as `blocked` unless the output style is the default, no MCP servers and only built-in plugins are loaded, and the only skills added are the arm's.

An empty configuration directory is signed out, so the runner needs a token in `CLAUDE_CODE_OAUTH_TOKEN`. `claude setup-token` creates one. The token lives in 1Password, and [.env.schema](.env.schema) names the item that holds it. [Varlock](https://varlock.dev) reads it through the 1Password desktop app, which asks you to approve, so the token is never written to a file or typed into a shell. This needs the `op` command-line tool and the desktop app's command-line integration turned on. Without a valid token, every run ends `blocked` with "Not logged in" and costs nothing.

`npm run env:load` shows which variables load, with secret values redacted.

Only Claude Code receives the token. The runner removes it from the environment of fixture set-up and check commands, because those run code a fixture supplies. The agent can still read it through its own `node` access, which is one more reason for the container under Safety.

## Not yet verified

One signed-in run without a skill has happened (Haiku on `eng-external-json`, 14 December 2026). A run's detail counts its denied tool calls. Expect zero: a denied call can change what the agent does, so treat a run with denials as suspect before counting it.

Still untested: that skills in a workspace's `.claude/skills/` appear in the start-up report under `--setting-sources project`. The first run with an arm settles it, because a missing skill blocks the run.

## Safety

The agent runs on this machine with full shell access inside its workspace folder. An earlier list of allowed programs was dropped: it denied chained test commands, which made agents fail for the runner's reason, and it gave little protection because `node` can run any code. The tasks and repositories are ours, so the exposure is an agent mistake rather than hostile input. Run it in a container before pointing it at fixtures or skills you did not write.

## Adding a fixture

See [fixtures/README.md](fixtures/README.md).
