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
node runner/cli.ts run --all --model sonnet --max-budget-usd 1
```

Runs Claude Code on every fixture. **This spends money.** It prints the most it can spend before it starts. `--model` is required so a run never depends on a default. Other options: `--arm`, `--effort`, `--runs`, `--timeout-seconds`.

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

An empty configuration directory is signed out, so the shell you start the runner from must carry credentials Claude Code accepts without a sign-in. `claude setup-token` creates a long-lived token for this; see Claude Code's authentication documentation for the environment variable that carries it. Without one, every run ends `blocked` with "Not logged in" and costs nothing.

## Not yet verified

No signed-in agent run has happened yet, so these are untested:

- that `--permission-mode dontAsk` with the allowed tools in `runner/claude.ts` lets the agent edit files and run `npm`, `npx` and `node` without stalling;
- that skills in a workspace's `.claude/skills/` appear in the start-up report under `--setting-sources project`.

The first signed-in run settles both: denied tool calls are counted in the run's detail, and a missing skill blocks the run.

## Safety

The agent runs on this machine with shell access limited to `npm`, `npx`, `node`, `git` and `ls`, but `node` can run any code. The tasks and repositories are ours, so the exposure is an agent mistake rather than hostile input. Run it in a container before pointing it at fixtures or skills you did not write.

## Adding a fixture

See [fixtures/README.md](fixtures/README.md).
