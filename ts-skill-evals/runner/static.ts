import { join } from "node:path";
import { exec, outputTail } from "./exec.ts";
import type { RuleFinding } from "./types.ts";

const ROOT = join(import.meta.dirname, "..");
/** The ast-grep project: `sgconfig.yml`, the rules and their tests. It also runs on its own, for example in CI. */
export const RULES_DIR = join(ROOT, "static-rules");
const AST_GREP = join(ROOT, "node_modules", ".bin", "ast-grep");

/**
 * The lines each file gained, read from a unified diff. Line numbers start at 1 and refer to the new file.
 * A fixture may already contain `any` or a cast; only lines the change added count against it.
 */
export function addedLines(patch: string): Map<string, Set<number>> {
  const added = new Map<string, Set<number>>();
  let lines: Set<number> | undefined;
  let next = 0;
  let inHunk = false;
  for (const line of patch.split("\n")) {
    if (line.startsWith("diff --git ")) {
      lines = undefined;
      inHunk = false;
    } else if (!inHunk && line.startsWith("+++ ")) {
      // `+++ /dev/null` is a deleted file, which gains no lines.
      lines = line.startsWith("+++ b/") ? new Set() : undefined;
      if (lines !== undefined) added.set(line.slice("+++ b/".length), lines);
    } else if (line.startsWith("@@ ")) {
      const start = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(line)?.[1];
      if (start === undefined) throw new Error(`unreadable hunk header: ${line}`);
      next = Number(start);
      inHunk = true;
    } else if (inHunk && line.startsWith("+")) {
      lines?.add(next);
      next++;
    } else if (inHunk && line.startsWith(" ")) {
      next++;
    }
  }
  return added;
}

function isFinding(value: unknown): value is { file: string; ruleId: string; severity: string; range: { start: { line: number } } } {
  if (typeof value !== "object" || value === null) return false;
  if (!("file" in value) || typeof value.file !== "string") return false;
  if (!("ruleId" in value) || typeof value.ruleId !== "string") return false;
  if (!("severity" in value) || typeof value.severity !== "string") return false;
  if (!("range" in value) || typeof value.range !== "object" || value.range === null) return false;
  const range = value.range;
  if (!("start" in range) || typeof range.start !== "object" || range.start === null) return false;
  return "line" in range.start && typeof range.start.line === "number";
}

/** Reads `ast-grep scan --json=stream` output: one finding per line, with lines counted from 0. */
export function parseFindings(stdout: string): RuleFinding[] {
  const findings: RuleFinding[] = [];
  for (const line of stdout.split("\n")) {
    if (line.trim() === "") continue;
    const parsed: unknown = JSON.parse(line);
    if (!isFinding(parsed)) throw new Error(`unreadable ast-grep finding: ${line.slice(0, 200)}`);
    findings.push({ ruleId: parsed.ruleId, severity: parsed.severity, file: parsed.file, line: parsed.range.start.line + 1 });
  }
  return findings;
}

/** Findings that start on a line the change added. */
export function onAddedLines(findings: readonly RuleFinding[], added: ReadonlyMap<string, ReadonlySet<number>>): RuleFinding[] {
  return findings.filter((finding) => added.get(finding.file)?.has(finding.line) === true);
}

/**
 * Runs the static rules over the TypeScript files the change touched and keeps the findings on added lines.
 * Returns a string when the scan could not run, so a missing scan is never read as "no findings".
 */
export async function scanChange(workspace: string, patch: string): Promise<RuleFinding[] | string> {
  const added = addedLines(patch);
  const files = [...added].filter(([file, lines]) => /\.tsx?$/.test(file) && lines.size > 0).map(([file]) => file);
  if (files.length === 0) return [];
  const result = await exec([AST_GREP, "scan", "--config", join(RULES_DIR, "sgconfig.yml"), "--json=stream", ...files], {
    cwd: workspace,
    timeoutSeconds: 60
  });
  if (result.startError !== null) return `could not start ast-grep: ${result.startError}`;
  if (result.timedOut) return "ast-grep timed out after 60 s";
  try {
    // ast-grep exits with 1 when an error-level rule matches, so the exit code does not tell a failed scan apart.
    const findings = parseFindings(result.stdout);
    if (findings.length === 0 && result.exitCode !== 0) return `ast-grep failed: ${outputTail(result)}`;
    return onAddedLines(
      findings.filter((finding) => finding.ruleId !== "unused-suppression"),
      added
    );
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}
