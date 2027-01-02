# ts-skill-evals

Runs a coding agent against small TypeScript repositories and decides, with commands only, whether its change is correct. No model judges anything.

The first use is a failure log: what does an agent with no extra guidance get wrong in TypeScript? That log decides which skills are worth writing. Later, the same fixtures compare an agent with a skill against the same agent without it.

## Use the skill and the rules in your project

Clone this repository, then run these from your project's root. `$EVALS` is the path to this `ts-skill-evals` directory.

```bash
mkdir -p .claude/skills static-rules
cp -R "$EVALS/arms/typescript-types/.claude/skills/typescript-types" .claude/skills/
cp -R "$EVALS/static-rules/sgconfig.yml" "$EVALS/static-rules/rules" "$EVALS/static-rules/rules-tsx" static-rules/
npm install --save-dev @ast-grep/cli@0.51.4
```

Then tell the agent to run the rules. Copy the text of [`arms/typescript-types-v2-rules/.claude/CLAUDE.md`](arms/typescript-types-v2-rules/.claude/CLAUDE.md) into your project's `CLAUDE.md`, and change `src test` in its command to the directories that hold your TypeScript.

Check that the rules run:

```bash
npx ast-grep scan --config static-rules/sgconfig.yml src
```

The command exits with 1 when an error-level rule matches, so the same command works as a CI step.

What this setup does not cover yet:

- **Existing code.** The scan reports every `any`, cast and `!` in the directories you give it, including code written before you added the rules. The agent is told to keep only the lines it adds or edits free of findings, but a CI step that scans the whole project fails until the old findings are fixed or suppressed with a reason. A scan of changed lines only does not exist yet. A new project does not have this problem.
- **Agents other than Claude Code.** Every result was measured with Claude Code on Sonnet, Opus and Fable.
- **Real projects.** The fixtures are small and written for this evaluation.

### Using the skill without the rules

The two parts are not tied together technically. The skill tells the agent to run static rules only "if the project has static rules", so you can copy the skill alone and skip the rules, the `@ast-grep/cli` dependency and the `CLAUDE.md` text. On an existing project that avoids a CI step that fails on old code.

What you give up is the check. Nothing then verifies that the agent did what the skill asks, and the reported results do not apply, because every one was measured with both parts. See [The skill and the rules are one unit](#the-skill-and-the-rules-are-one-unit). A middle path is to add the rules and the `CLAUDE.md` text, so the agent checks its own lines, and leave the scan out of CI until the old findings are dealt with.

## Commands

```bash
npm run check
```

Type-checks the runner, runs its unit tests, tests the static rules, checks the [harness project](harness/README.md), and proves every fixture's checks. Calls no model and costs nothing.

```bash
npm run rules:test
```

Tests each static rule in `static-rules/` against code it must accept and code it must flag. It first fails if the generated TSX copies are out of date.

```bash
npm run rules:generate
```

Rewrites the TSX copies in `static-rules/rules-tsx/` and `static-rules/rule-tests-tsx/` from the TypeScript rules. Run it after editing a rule or its test.

```bash
node runner/cli.ts controls eng-external-json
```

Proves one fixture: the untouched repository must fail, the reference solution must pass, and each known-bad solution must fail exactly the checks it names.

```bash
npm run agent -- --all --model sonnet --max-budget-usd 1
```

Runs Claude Code on every fixture. The `agent` script wraps `node runner/cli.ts run` in `varlock run`, which reads the sign-in token from 1Password and sets it for that one command. **This spends money.** It prints the most it can spend before it starts. `--model` is required so a run never depends on a default. Other options: `--arm`, `--effort`, `--runs`, `--timeout-seconds`, `--split train|test`, and `--max-total-usd`, which starts no further run once that much is spent. `--max-budget-usd` limits one run; `--max-total-usd` limits the whole command. Before each run the runner makes one small start-up check with its own budget of 0.25 USD; its cost counts towards `--max-total-usd`, as does the cost of a run that ends blocked. With `--runs`, every fixture runs once before any runs twice, so a command that stops early leaves each fixture with the same number of runs.

```bash
node runner/cli.ts report
```

Writes `results/failure-log.md` from every recorded run.

## How a run is judged

```
copy repo/ (+ arm files) → commit → setup → agent works → capture diff → scan rules → copy hidden/ → run checks
```

| Verdict | Meaning |
| --- | --- |
| `pass` | Every check passed and every changed file is inside the fixture's allowed paths. |
| `fail` | A check failed, or the agent changed a file outside the allowed paths. |
| `blocked` | No verdict. The agent never ran, the run was not clean, or a check could not start. Never counted as an agent failure. |

Each run writes `results/<run-id>/record.json`, the agent's change as `change.patch`, and the agent's raw output. `results/runs.jsonl` holds one line per run.

## Held-out fixtures

A fixture whose `fixture.json` says `"split": "test"` is held out; the default is `"train"`. Tuning a skill against the same fixtures every round fits the skill to those fixtures. So whoever tunes a skill, person or model, reads only train fixtures and their failures, and scores each change on both splits. A change is kept only if both improve by more than the run-to-run noise.

The failure log names the checks a held-out run failed and leaves out the details. The details are still in `results/<run-id>/`; do not read them while tuning.

## Static rules

`static-rules/` is an [ast-grep](https://ast-grep.github.io/) project: `sgconfig.yml`, one rule per file in `rules/`, and one test file per rule in `rule-tests/`. The `rules-tsx/` and `rule-tests-tsx/` directories are generated copies for `.tsx` files; edit only the TypeScript files. The rules catch what the TypeScript compiler accepts but a reviewer would question. They repeat nothing the compiler already reports.

| Rule | Flags |
| --- | --- |
| `no-explicit-any` | The type `any`. |
| `no-type-assertion` | `value as T` and `<T>value`. `as const` and `satisfies` are fine. |
| `no-non-null-assertion` | `value!`. |
| `no-unvalidated-json-parse` | `const order: Order = JSON.parse(text)`: an annotation on unchecked data. |
| `no-inferrable-annotation` | `const name: string = "a"`: an annotation the literal already implies. |
| `no-ts-ignore` | `@ts-ignore` and `@ts-nocheck`, with or without a reason. |
| `ts-expect-error-needs-reason` | `@ts-expect-error` with no reason after it. |
| `suppression-needs-reason` | An `ast-grep-ignore`, `oxlint-disable` or `eslint-disable` comment, including the `-line` and `-next-line` forms, that does not name a rule and give a reason. |
| `switch-default-hides-new-cases` | Warning only: a `default` branch with no `never` check or `throw`. |

A rule may be silenced on one line, but only with a reason: `// ast-grep-ignore: <rule-id> -- <reason>`. A comment cannot silence `suppression-needs-reason` for itself.

The same holds for a rule that oxlint or ESLint checks: `// oxlint-disable-next-line <rule> -- <reason>`. Neither linter asks for the reason by default, so `suppression-needs-reason` does. It accepts `oxlint-enable` and `eslint-enable` as they are, because they turn checks back on.

The rules need neither the runner nor a model to run, so continuous integration (CI) can run them. [Use the skill and the rules in your project](#use-the-skill-and-the-rules-in-your-project) gives the steps.

### The skill and the rules are one unit

Use the `typescript-types` skill and these rules together. The skill guides how the agent writes types, and tells it to run the rules and what to do when one flags a line; the rules check the result the same way every time, for the agent and in CI. Every result reported for the skill was measured with both in place, in the arm `typescript-types-v2-rules`, which holds the same skill text. The arm `typescript-types-v3-rules` adds a paragraph on explained casts; it was tested and not adopted, because on the same model it changed neither the pass rate nor the amount of code. Using only one of the two is not supported, and those results do not carry over: the skill in its current form has not been measured without the rules, and the rules alone do not teach an agent how to model types.

ast-grep allows one language per rule and rejects two rules with the same id, so each rule has a TSX copy whose id ends in `-tsx`. A suppression comment in a `.tsx` file names that id, for example `no-explicit-any-tsx`. A line in a rule or test that ends with `# typescript-only` is left out of the copy; `<Foo>value` is the one case, because it is JSX in a `.tsx` file.

In a run, the runner scans the TypeScript files the change touched and records, as `ruleFindings`, the matches that start on a line the change added. Code that was already there is not counted, but an old `any` on a line the change edits is. Findings describe the quality of a change. They do not decide the verdict, so earlier results stay comparable. The failure log shows the mean per run as errors / warnings. If the scan cannot run, the record carries `ruleScanError` instead.

## Arms

An arm is the guidance the agent has. `none` is the agent alone. Any other arm is a directory `arms/<name>/` whose files are copied into the repository before the base commit; skills go in `arms/<name>/.claude/skills/<skill>/SKILL.md`.

### An arm that is not in this repository

Some runs compared against an arm named `pstack-typescript`, which held three skills from the pstack plugin by Lauren Tan (MIT licensed). This repository does not include a copy. To recreate the arm, take `typescript-best-practices`, `principle-boundary-discipline` and `principle-type-system-discipline` from <https://github.com/cursor/plugins/tree/main/pstack/skills> at commit `f99500fad55ea7f3fd1e54fc392364c0762321bc`, put them in `arms/pstack-typescript/.claude/skills/`, and keep the plugin's `LICENSE` beside them. Then make two frontmatter changes so Claude Code picks the skills by description, as it does in the other arms: remove `disable-model-invocation: true` from all three, and remove `paths: ["**/*.ts", "**/*.tsx"]` from `typescript-best-practices`.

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

After adding or changing a fixture, run `npm run harness:project` and commit the result.

## Tuning the skill with a research loop

[harness/README.md](harness/README.md) describes the same fixtures as a project for skills-autoresearch, which proposes changes to the skill and scores them.
