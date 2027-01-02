import assert from "node:assert/strict";
import { test } from "node:test";
import { outOfScope, untrackedByDiff } from "./workspace.ts";

test("reports only files outside the allowed globs", () => {
  const changed = ["src/settings.ts", "src/deep/nested.ts", "test/a.test.ts", "package.json", ".claude/skills/x/SKILL.md"];
  assert.deepEqual(outOfScope(changed, ["src/**", "test/**"]), ["package.json", ".claude/skills/x/SKILL.md"]);
});

test("treats every change as out of scope when nothing is allowed", () => {
  assert.deepEqual(outOfScope(["src/a.ts"], []), ["src/a.ts"]);
});

test("finds the paths that the diff would not report", () => {
  const paths = ["src/a.ts", "node_modules/typescript/bin/tsc", "src/node_modules/x.js", ".git/config", "cache.tsbuildinfo"];
  assert.deepEqual(untrackedByDiff(paths), [
    "node_modules/typescript/bin/tsc",
    "src/node_modules/x.js",
    ".git/config",
    "cache.tsbuildinfo"
  ]);
});

test("a path that only resembles an untracked one is reported by the diff", () => {
  assert.deepEqual(untrackedByDiff(["src/git/config.ts", "src/.gitignore", "src/node_modules.ts"]), []);
});
