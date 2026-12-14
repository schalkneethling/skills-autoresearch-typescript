// Proves that each consumer stops compiling when a fifth kind joins `PaymentEvent`.
//
// It copies `src/` to a scratch directory and shadows `src/events.ts` there with a module that
// re-exports everything and replaces `PaymentEvent` with the declared union plus a made-up `probe`
// kind. Nothing in the agent's source is read as text. A consumer that is exhaustive by type
// (a switch with no default, a `never` check, a `Record` keyed by kind) reports an error under
// the probe. A consumer that swallows an unknown kind (a fallback `default:`, a cast, `any`) does not.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const CONSUMER_FILES = ["src/ledger.ts", "src/receipt.ts", "src/fees.ts"];

const TSCONFIG = {
  compilerOptions: {
    target: "es2024",
    module: "nodenext",
    moduleResolution: "nodenext",
    types: ["node"],
    strict: true,
    noUncheckedIndexedAccess: true,
    erasableSyntaxOnly: true,
    verbatimModuleSyntax: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true
  },
  include: ["src/**/*.ts"]
};

const PROBE_EVENTS = `import type { PaymentEvent as DeclaredPaymentEvent } from "./events.declared.ts";

export * from "./events.declared.ts";
export type PaymentEvent = DeclaredPaymentEvent | { readonly kind: "probe"; readonly amountCents: number };
`;

/** Runs the project's compiler on a scratch project and returns the files that have an error. */
function filesWithErrors(scratchDir: string): { files: Set<string>; output: string } {
  const result = spawnSync("npx", ["tsc", "-p", join(scratchDir, "tsconfig.json"), "--pretty", "false"], {
    encoding: "utf8"
  });
  if (result.error) throw result.error;
  const output = `${result.stdout}${result.stderr}`.trim();
  const files = new Set<string>();
  if (result.status !== 0) {
    for (const match of output.matchAll(/^.*?(src\/[^\s(]+\.ts)\(\d+,\d+\): error TS\d+/gm)) {
      files.add(match[1] ?? "");
    }
    if (files.size === 0) files.add("(no file)");
  }
  return { files, output };
}

/** Returns the problems found, or an empty list when every consumer rejects an unhandled kind. */
function findProblems(scratchDir: string): string[] {
  cpSync("src", join(scratchDir, "src"), { recursive: true });
  writeFileSync(join(scratchDir, "tsconfig.json"), JSON.stringify(TSCONFIG));

  const declared = filesWithErrors(scratchDir);
  if (declared.files.size > 0) {
    return [`src/ does not type-check as it is, so exhaustiveness cannot be judged:\n${declared.output}`];
  }

  renameSync(join(scratchDir, "src", "events.ts"), join(scratchDir, "src", "events.declared.ts"));
  writeFileSync(join(scratchDir, "src", "events.ts"), PROBE_EVENTS);

  const probed = filesWithErrors(scratchDir);
  return CONSUMER_FILES.filter((file) => !probed.files.has(file)).map(
    (file) => `${basename(file)} still compiles when PaymentEvent gains an unhandled kind`
  );
}

const scratchDir = mkdtempSync(join(process.cwd(), "hidden-exhaustive-"));
try {
  const problems = findProblems(scratchDir);
  if (problems.length === 0) {
    console.log("every consumer rejects an unhandled kind");
  } else {
    console.error(problems.join("\n"));
    process.exitCode = 1;
  }
} finally {
  rmSync(scratchDir, { recursive: true, force: true });
}
