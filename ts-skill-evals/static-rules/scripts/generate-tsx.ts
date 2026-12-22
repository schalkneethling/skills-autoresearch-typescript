/**
 * Writes a TSX copy of every TypeScript rule and rule test.
 *
 * ast-grep allows one language per rule and rejects two rules with the same id, so `.tsx` files need
 * their own rules. The TypeScript files are the only ones to edit; this script derives the rest.
 *
 *   node static-rules/scripts/generate-tsx.ts           writes the copies
 *   node static-rules/scripts/generate-tsx.ts --check   exits with 1 when a copy is missing, stale or orphaned
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
/** A line that ends with this comment exists only in TypeScript, such as `<Foo>value`, which is JSX in a `.tsx` file. */
const TYPESCRIPT_ONLY = /\s#\s*typescript-only\s*$/;
const TSX_SUFFIX = "-tsx";

/** The TSX copy of one rule or rule-test file. Throws when the file is not in the shape the copy relies on. */
export function toTsx(source: string, sourcePath: string, kind: "rule" | "test"): string {
  let ids = 0;
  let languages = 0;
  const lines = source
    .split("\n")
    .filter((line) => !TYPESCRIPT_ONLY.test(line))
    .map((line) => {
      const id = /^id: ([a-z0-9-]+)$/.exec(line)?.[1];
      if (id !== undefined) {
        ids++;
        return `id: ${id}${TSX_SUFFIX}`;
      }
      if (line === "language: TypeScript") {
        languages++;
        return "language: Tsx";
      }
      return line;
    });
  if (ids !== 1) throw new Error(`${sourcePath}: expected exactly one top-level \`id:\` line, found ${ids}`);
  const expectedLanguages = kind === "rule" ? 1 : 0;
  if (languages !== expectedLanguages) {
    throw new Error(`${sourcePath}: expected ${expectedLanguages} \`language: TypeScript\` line(s), found ${languages}`);
  }
  return `# Generated from ${sourcePath} by scripts/generate-tsx.ts. Do not edit.\n${lines.join("\n")}`;
}

const SETS = [
  { from: "rules", to: "rules-tsx", kind: "rule", rename: (name: string) => name.replace(/\.yml$/, `${TSX_SUFFIX}.yml`) },
  { from: "rule-tests", to: "rule-tests-tsx", kind: "test", rename: (name: string) => name.replace(/-test\.yml$/, `${TSX_SUFFIX}-test.yml`) }
] as const;

async function main(check: boolean): Promise<number> {
  const problems: string[] = [];
  for (const set of SETS) {
    const sources = (await readdir(join(ROOT, set.from))).filter((name) => name.endsWith(".yml")).sort();
    await mkdir(join(ROOT, set.to), { recursive: true });
    const wanted = new Map<string, string>();
    for (const name of sources) {
      const sourcePath = `${set.from}/${name}`;
      wanted.set(set.rename(name), toTsx(await readFile(join(ROOT, sourcePath), "utf8"), sourcePath, set.kind));
    }
    for (const name of await readdir(join(ROOT, set.to))) {
      if (wanted.has(name)) continue;
      if (check) problems.push(`${set.to}/${name} has no source in ${set.from}/`);
      else await rm(join(ROOT, set.to, name));
    }
    for (const [name, content] of wanted) {
      const path = join(ROOT, set.to, name);
      const current = await readFile(path, "utf8").catch(() => null);
      if (current === content) continue;
      if (check) problems.push(`${set.to}/${name} is ${current === null ? "missing" : "out of date"}`);
      else await writeFile(path, content);
    }
  }
  for (const problem of problems) console.error(problem);
  if (problems.length > 0) console.error("Run `npm run rules:generate` and commit the result.");
  return problems.length > 0 ? 1 : 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.includes("--check"));
