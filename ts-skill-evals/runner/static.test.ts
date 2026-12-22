import assert from "node:assert/strict";
import { test } from "node:test";
import { addedLines, onAddedLines, parseFindings } from "./static.ts";

const PATCH = `diff --git a/src/a.ts b/src/a.ts
index 111..222 100644
--- a/src/a.ts
+++ b/src/a.ts
@@ -1,4 +1,5 @@
 const kept = 1;
-const removed = 2;
+const changed = 2;
+const added = 3;
 const alsoKept = 4;
@@ -10,2 +11,3 @@ function context() {
 }
+++ not a file header
 
diff --git a/src/new.ts b/src/new.ts
new file mode 100644
--- /dev/null
+++ b/src/new.ts
@@ -0,0 +1,2 @@
+export const one = 1;
+export const two = 2;
diff --git a/src/gone.ts b/src/gone.ts
deleted file mode 100644
--- a/src/gone.ts
+++ /dev/null
@@ -1 +0,0 @@
-export const gone = 0;
`;

test("lists the lines each file gained, numbered in the new file", () => {
  const added = addedLines(PATCH);
  assert.deepEqual([...(added.get("src/a.ts") ?? [])], [2, 3, 12]);
  assert.deepEqual([...(added.get("src/new.ts") ?? [])], [1, 2]);
  assert.equal(added.has("src/gone.ts"), false);
});

test("reads ast-grep's stream output and converts lines to count from 1", () => {
  const stdout = `${JSON.stringify({ file: "src/a.ts", ruleId: "no-explicit-any", severity: "error", range: { start: { line: 2, column: 4 } } })}\n`;
  assert.deepEqual(parseFindings(stdout), [{ ruleId: "no-explicit-any", severity: "error", file: "src/a.ts", line: 3 }]);
  assert.throws(() => parseFindings('{"file":"src/a.ts"}\n'), /unreadable ast-grep finding/);
});

test("keeps only findings on added lines, so code that was already there is not counted", () => {
  const finding = (file: string, line: number) => ({ ruleId: "no-explicit-any", severity: "error", file, line });
  const kept = onAddedLines([finding("src/a.ts", 1), finding("src/a.ts", 3), finding("src/other.ts", 3)], addedLines(PATCH));
  assert.deepEqual(kept, [finding("src/a.ts", 3)]);
});

test("an arm that ships the rules ships the current ones", async () => {
  const { readdir } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const { RULES_DIR } = await import("./static.ts");
  const { directoryExists, hashDirectory } = await import("./workspace.ts");
  const armsDir = join(import.meta.dirname, "..", "arms");
  let checked = 0;
  for (const arm of await readdir(armsDir)) {
    const copy = join(armsDir, arm, "static-rules");
    if (!(await directoryExists(copy))) continue;
    for (const part of ["rules", "rules-tsx"]) {
      assert.equal(await hashDirectory(join(copy, part)), await hashDirectory(join(RULES_DIR, part)), `arms/${arm}/static-rules/${part} is out of date`);
    }
    checked++;
  }
  assert.ok(checked > 0, "no arm ships the rules, so this test checks nothing");
});
