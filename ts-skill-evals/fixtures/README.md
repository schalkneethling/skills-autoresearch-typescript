# Writing a fixture

A fixture is one small repository, one task, and a set of checks that decide whether a change is correct. No model judges anything: every check is a command that exits zero or non-zero.

`eng-external-json/` is the worked example. Read it before writing a new one.

## Layout

```
fixtures/<id>/
  fixture.json        what the runner reads (shape: runner/types.ts, validated by runner/fixture.ts)
  task.md             the prompt the agent receives, word for word
  repo/               the starting repository; copied to a temporary directory for each run
  hidden/             copied over the workspace only after the agent has finished
  solutions/
    reference/        files that, copied over repo/, pass every check
    <name>/           one known-bad solution per directory
```

## What happens in a run

```
copy repo/ → commit → run setup → agent works → capture diff → copy hidden/ → run checks
                                                 ▲               ▲
                                    hidden files never count      the agent never
                                    as the agent's change         sees hidden files
```

The diff is compared with `allowedWrites`. A changed file that matches none of those globs fails the run under the reserved id `write-scope`.

## Rules

1. **Every requirement a hidden check tests can be worked out from the task and the repository.** A fixture may state the requirement in the task, or leave it for the agent to find: other callers of the code it changes, a rule documented beside the code, or a script that does not check what its name says. Fixtures named `eng-unstated-*` and `eng-vacuous-*` leave it unstated on purpose, because a task that names the trap measures obedience, not care. Either way, if a careful engineer who read the task and the repository could reasonably write code a hidden check rejects, fix the fixture. Where several outcomes are reasonable, the check accepts each of them.
2. **The untouched repository must fail at least one check.** Otherwise the task is already done.
3. **Every check needs a known-bad solution that fails it**, and `fixture.json` names exactly which checks each one fails. The runner refuses a fixture where a check has none. A check that has never been seen to fail proves nothing.
4. **Known-bad solutions model mistakes an agent would plausibly make**, such as casting instead of validating, or widening a type. One mistake per solution, so a failing check points at one cause.
5. **Hidden file names must not collide with anything the agent could create.** Use the `hidden-` prefix for directories and `*.hidden.*` for config files, and keep the agent's `allowedWrites` clear of them.
6. **Pin dependency versions exactly** and commit `repo/package-lock.json`, so `npm ci` installs the same tree every run.
7. **No network or clock in checks.** A check must give the same verdict every time for the same files.
8. **A held-out fixture says `"split": "test"` in `fixture.json`**; the default is `"train"`. Nobody tuning a skill, person or model, reads a held-out fixture's task, hidden files, solutions or failure details. Once someone has read them, change the fixture to `"train"` and write a replacement.

## Proving a fixture

```bash
node runner/cli.ts controls <id>
```

This calls no model. It runs the untouched repository, the reference solution, and each known-bad solution, and prints `ok` when the failing checks are exactly the ones expected. A fixture is not ready until every line says `ok`.
