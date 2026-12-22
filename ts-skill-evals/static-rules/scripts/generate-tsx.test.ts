import assert from "node:assert/strict";
import { test } from "node:test";
import { toTsx } from "./generate-tsx.ts";

const RULE = `id: no-type-assertion
language: TypeScript
rule:
  any:
    - kind: as_expression
    - kind: type_assertion # typescript-only
`;

test("renames the rule, switches the language and drops TypeScript-only lines", () => {
  assert.equal(
    toTsx(RULE, "rules/no-type-assertion.yml", "rule"),
    `# Generated from rules/no-type-assertion.yml by scripts/generate-tsx.ts. Do not edit.
id: no-type-assertion-tsx
language: Tsx
rule:
  any:
    - kind: as_expression
`
  );
});

test("a test file has an id but no language line", () => {
  const copy = toTsx(`id: no-explicit-any\nvalid:\n  - "let a = 1;"\n`, "rule-tests/no-explicit-any-test.yml", "test");
  assert.match(copy, /^id: no-explicit-any-tsx$/m);
});

test("refuses a file it cannot copy faithfully", () => {
  assert.throws(() => toTsx("language: TypeScript\n", "rules/x.yml", "rule"), /exactly one top-level `id:` line, found 0/);
  assert.throws(() => toTsx("id: x\nlanguage: JavaScript\n", "rules/x.yml", "rule"), /expected 1 `language: TypeScript` line/);
});
