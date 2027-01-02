# Harness project

`project/` holds the fixtures as a project for [skills-autoresearch](https://github.com/schalkneethling/skills-autoresearch-flue), called the harness below. The harness runs a research loop: a model proposes a change to the `typescript-types` skill, and the change is kept only when the evals score higher with it. The runner in this repository measures a skill. It does not change one.

No model-backed run of this project has happened yet. The commands on this page that call no model have been run.

## How the fixtures map to the project

| In `ts-skill-evals`                                   | In the harness project                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------------------------- |
| A fixture                                             | An eval with the same id, in `project/evals/eval-cases.json`                      |
| `task.md` and `repo/`, without `package-lock.json`    | The eval's input files, in `project/input/<id>/`                                  |
| The checks, the hidden files and the allowed paths    | The verifier, `verify.ts`, which reads them from the fixture                      |
| `"split": "test"`                                     | A test eval, which the harness never shows to the model that edits the skill      |
| The skill in `arms/typescript-types/`                 | The seed skill, named by `origin_skill` in `project/config.json`                  |

`project/evals/eval-cases.json` and `project/input/` are generated. Edit the fixtures, then run `npm run harness:project` and commit the result. `npm run check` fails when the copies are out of date.

`project/config.json`, `project/evals/rubric.md` and the three files in `project/roles/` are written by hand.

## How an eval is scored

```
producer: one model call                judge: one model call            verifier: commands only
reads the task, the repository   →      scores two rubric dimensions  →  copies the files over the fixture's
and the skill, returns the              from 0 to 1 each                 repository and runs its checks
files it changed
                                                                         pass: the judge's score stands
                                                                         fail: the score becomes 0
```

The verifier judges the producer's files the way the runner judges an agent's change. It uses the runner's own code, so a fixture gives the same verdict in both.

Every eval has the same title. A fixture's own title can name what its hidden checks test, and the producer reads an eval's title.

## What differs from a run with the runner

Scores from the harness cannot be compared with the runner's failure log, for these reasons.

- **The producer cannot run commands.** It is one model call that returns files. An agent in the runner can run the tests, the type check and the static rules, and fix what they report. The skill tells an agent to run the static rules. The producer cannot follow that instruction.
- **A model scores part of the result.** The runner uses commands only. Here a judge model scores how well the change uses the type system, and the commands decide only whether that score counts.
- **A check that could not run counts against the eval.** The runner records such a run as `blocked` and leaves it out of the pass rate. The harness reads every exit code other than 0 as a failed eval. The verifier exits with 2 in that case, so `verifier-result.json` tells the two apart.
- **Rule findings are recorded and not scored.** Each verification writes a run record with its `ruleFindings` to `harness/results/`. Nothing in the harness reads them.

The model that edits the skill is told which evals failed verification. It is not shown the verifier's output, because `show_output_to_researcher` is `false` in `project/config.json`. The output is kept in each eval's `verifier-result.json`.

## Commands

These call no model.

```bash
npm run harness:project
```

Writes `project/evals/eval-cases.json` and `project/input/` from the fixtures.

```bash
npm run harness:check
```

Exits with 1 when a generated file is missing, out of date or left over.

```bash
npm run harness:e2e
```

Runs the verifier the way the harness does, on stored solutions of one fixture. It installs that fixture's dependencies, so it needs the network.

## Running the harness

Run the harness from a checkout of its repository, and pass this project's path. **The `baseline`, `calibrate`, `evaluate` and `research` commands spend money.** The harness guide, [Using the Harness](https://github.com/schalkneethling/skills-autoresearch-flue/blob/main/docs/using-the-harness.md), describes each command, its cost preview and `--budget-usd`.

```bash
varlock run -- pnpm run autoresearch -- baseline --project path/to/ts-skill-evals/harness/project
```

A run writes to `project/workspace/`, and each verification writes a run record to `harness/results/`. Git ignores both.

The verifier runs the files a model returned, as part of the fixture's tests, on this machine. The [Safety](../README.md#safety) section of the main README applies.
