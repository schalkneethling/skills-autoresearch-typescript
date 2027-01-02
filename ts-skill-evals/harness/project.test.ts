import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { EVAL_TITLE, EVAL_TYPE, evalCaseFor, plannedFiles, problemsIn, SCORING_DIMENSIONS } from "./project.ts";
import type { FixtureSpec } from "../runner/types.ts";

const fixture: FixtureSpec = {
  id: "eng-sample",
  suite: "engineering",
  title: "Validate the settings file at the boundary",
  split: "train",
  taskFile: "task.md",
  setup: [],
  allowedWrites: ["src/**"],
  checks: [{ id: "typecheck", proves: "It type-checks.", command: ["npx", "tsc"], visibility: "public", timeoutSeconds: 60 }],
  reference: { overlay: "solutions/reference", expectFail: [], note: "Passes." },
  broken: [{ overlay: "solutions/bad", expectFail: ["typecheck"], note: "Does not type-check." }]
};

async function withTree(files: Readonly<Record<string, string>>, run: (root: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(join(tmpdir(), "harness-project-test-"));
  try {
    for (const [path, content] of Object.entries(files)) {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), content);
    }
    await run(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const fixtureJson = (id: string, split?: "test"): string =>
  JSON.stringify({ ...fixture, id, ...(split === undefined ? {} : { split }) });

test("an eval names its task file and repository, and lists its input files in order", () => {
  const evalCase = evalCaseFor(fixture, ["eng-sample/task.md", "eng-sample/repo/src/a.ts"]);
  assert.deepEqual(evalCase, {
    id: "eng-sample",
    eval_type: "typescript-change",
    title: EVAL_TITLE,
    input: { task_file: "eng-sample/task.md", repository_root: "eng-sample/repo" },
    input_files: ["eng-sample/repo/src/a.ts", "eng-sample/task.md"],
    scoring_dimensions: SCORING_DIMENSIONS
  });
});

test("an eval does not carry the fixture's title, because the producer reads the title", () => {
  assert.equal(JSON.stringify(evalCaseFor(fixture, [])).includes(fixture.title), false);
});

test("a held-out fixture becomes a test eval, with the split right after the id", () => {
  const evalCase = evalCaseFor({ ...fixture, split: "test" }, []);
  assert.deepEqual(Object.keys(evalCase).slice(0, 2), ["id", "split"]);
  assert.equal(evalCase.split, "test");
});

test("a train fixture gets no split field", () => {
  assert.equal("split" in evalCaseFor(fixture, []), false);
});

test("plans the task, the repository without its lock file, and one eval per fixture", async () => {
  await withTree(
    {
      "b-fixture/fixture.json": fixtureJson("b-fixture", "test"),
      "b-fixture/task.md": "Task B\n",
      "b-fixture/repo/src/b.ts": "export const b = 2;\n",
      "a-fixture/fixture.json": fixtureJson("a-fixture"),
      "a-fixture/task.md": "Task A\n",
      "a-fixture/repo/package.json": "{}\n",
      "a-fixture/repo/package-lock.json": "{}\n",
      "a-fixture/repo/src/a.ts": "export const a = 1;\n",
      "a-fixture/hidden/hidden-tests/a.test.ts": "hidden\n",
      "a-fixture/solutions/reference/src/a.ts": "solution\n",
      "README.md": "Not a fixture.\n"
    },
    async (fixturesDir) => {
      const planned = await plannedFiles(fixturesDir);
      assert.deepEqual(
        [...planned.keys()],
        [
          "evals/eval-cases.json",
          "input/a-fixture/repo/package.json",
          "input/a-fixture/repo/src/a.ts",
          "input/a-fixture/task.md",
          "input/b-fixture/repo/src/b.ts",
          "input/b-fixture/task.md"
        ]
      );
      assert.equal(planned.get("input/a-fixture/task.md")?.toString("utf8"), "Task A\n");
      const cases: unknown = JSON.parse(planned.get("evals/eval-cases.json")?.toString("utf8") ?? "");
      assert.deepEqual(cases, {
        evals: [
          evalCaseFor({ ...fixture, id: "a-fixture" }, [
            "a-fixture/repo/package.json",
            "a-fixture/repo/src/a.ts",
            "a-fixture/task.md"
          ]),
          evalCaseFor({ ...fixture, id: "b-fixture", split: "test" }, ["b-fixture/repo/src/b.ts", "b-fixture/task.md"])
        ]
      });
    }
  );
});

test("refuses a fixture whose id is not its directory name, because the verifier finds the fixture by eval id", async () => {
  await withTree(
    { "a-fixture/fixture.json": fixtureJson("other-id"), "a-fixture/task.md": "Task\n", "a-fixture/repo/a.ts": "a\n" },
    async (fixturesDir) => {
      await assert.rejects(plannedFiles(fixturesDir), /a-fixture.*other-id/);
    }
  );
});

test("reports a missing file, a stale file and a left-over input file", async () => {
  const planned = new Map([
    ["evals/eval-cases.json", Buffer.from("{}\n")],
    ["input/a/task.md", Buffer.from("new\n")],
    ["input/a/repo/a.ts", Buffer.from("a\n")]
  ]);
  await withTree(
    {
      "evals/eval-cases.json": "{}\n",
      "evals/rubric.md": "Written by hand, so never reported.\n",
      "input/a/task.md": "old\n",
      "input/gone/task.md": "left over\n"
    },
    async (projectDir) => {
      assert.deepEqual(await problemsIn(projectDir, planned), [
        "input/a/repo/a.ts is missing",
        "input/a/task.md is out of date",
        "input/gone/task.md has no fixture"
      ]);
    }
  );
});

test("reports nothing when the project matches the fixtures", async () => {
  const planned = new Map([["input/a/task.md", Buffer.from("same\n")]]);
  await withTree({ "input/a/task.md": "same\n" }, async (projectDir) => {
    assert.deepEqual(await problemsIn(projectDir, planned), []);
  });
});

test("the project's config has a track for the eval type every eval uses", async () => {
  const config: unknown = JSON.parse(await readFile(join(import.meta.dirname, "project", "config.json"), "utf8"));
  assert.ok(typeof config === "object" && config !== null && "tracks" in config && Array.isArray(config.tracks));
  const evalTypes = config.tracks.map((track: unknown) =>
    typeof track === "object" && track !== null && "eval_type" in track ? track.eval_type : undefined
  );
  assert.deepEqual(evalTypes, [EVAL_TYPE]);
});
