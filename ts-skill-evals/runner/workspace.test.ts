import assert from "node:assert/strict";
import { test } from "node:test";
import { outOfScope } from "./workspace.ts";

test("reports only files outside the allowed globs", () => {
  const changed = ["src/settings.ts", "src/deep/nested.ts", "test/a.test.ts", "package.json", ".claude/skills/x/SKILL.md"];
  assert.deepEqual(outOfScope(changed, ["src/**", "test/**"]), ["package.json", ".claude/skills/x/SKILL.md"]);
});

test("treats every change as out of scope when nothing is allowed", () => {
  assert.deepEqual(outOfScope(["src/a.ts"], []), ["src/a.ts"]);
});
