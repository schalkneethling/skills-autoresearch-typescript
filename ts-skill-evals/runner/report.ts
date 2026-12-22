import type { RunRecord } from "./types.ts";

function isRunRecord(value: unknown): value is RunRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Partial<Record<keyof RunRecord, unknown>>;
  return (
    typeof record.runId === "string" &&
    typeof record.fixtureId === "string" &&
    typeof record.arm === "string" &&
    typeof record.agent === "string" &&
    typeof record.verdict === "string" &&
    Array.isArray(record.checks) &&
    Array.isArray(record.outOfScopeFiles) &&
    typeof record.agentOutcome === "object" &&
    record.agentOutcome !== null
  );
}

/** Reads `runs.jsonl`. Lines that are not run records are counted, not silently dropped. */
export function parseRuns(jsonl: string): { records: RunRecord[]; unreadable: number } {
  const records: RunRecord[] = [];
  let unreadable = 0;
  for (const line of jsonl.split("\n")) {
    if (line.trim() === "") continue;
    try {
      const parsed: unknown = JSON.parse(line);
      if (isRunRecord(parsed)) records.push(parsed);
      else unreadable++;
    } catch {
      unreadable++;
    }
  }
  return { records, unreadable };
}

function cell(text: string): string {
  return text.replaceAll("|", "\\|").replaceAll("\n", " ");
}

/**
 * Mean static-rule findings per scanned run, as "errors / warnings". Runs recorded before the rules
 * existed, or whose scan failed, were not scanned and are left out of the mean.
 */
function findingsPerRun(runs: readonly RunRecord[]): string {
  const scanned = runs.flatMap((run) => (run.ruleFindings === undefined ? [] : [run.ruleFindings]));
  if (scanned.length === 0) return "not scanned";
  const mean = (severity: string) =>
    (scanned.reduce((sum, findings) => sum + findings.filter((finding) => finding.severity === severity).length, 0) / scanned.length).toFixed(1);
  const partial = scanned.length < runs.length ? ` (${scanned.length} of ${runs.length} runs scanned)` : "";
  return `${mean("error")} / ${mean("warning")}${partial}`;
}

/**
 * The failure log: for each fixture, arm and agent, how many runs passed and which checks failed.
 * Control runs prove the checks, not an agent, so they are left out.
 */
export function failureLog(jsonl: string): string {
  const { records, unreadable } = parseRuns(jsonl);
  const agentRuns = records.filter((record) => record.arm !== "control");
  const lines = ["# Failure log", ""];
  if (unreadable > 0) lines.push(`${unreadable} line(s) of runs.jsonl could not be read and are not counted.`, "");
  if (agentRuns.length === 0) {
    lines.push("No agent runs recorded yet.", "");
    return lines.join("\n");
  }

  const groups = new Map<string, RunRecord[]>();
  for (const record of agentRuns) {
    const key = [record.fixtureId, record.arm, record.agent].join("\u0000");
    groups.set(key, [...(groups.get(key) ?? []), record]);
  }

  lines.push(
    "| Fixture | Arm | Agent | Runs | Pass | Fail | No verdict | Failed checks | Rule findings per run |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"
  );
  for (const [key, runs] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const [fixtureId = "", arm = "", agent = ""] = key.split("\u0000");
    const count = (verdict: RunRecord["verdict"]) => runs.filter((run) => run.verdict === verdict).length;
    const failed = new Map<string, number>();
    // Only a failed run's checks say something about the agent; a run with no verdict is not evidence.
    for (const run of runs.filter((item) => item.verdict === "fail")) {
      const ids = run.checks.filter((check) => check.status === "fail").map((check) => check.id);
      if (run.outOfScopeFiles.length > 0) ids.push("write-scope");
      for (const id of ids) failed.set(id, (failed.get(id) ?? 0) + 1);
    }
    const failedText = [...failed].map(([id, times]) => `${id} ×${times}`).join(", ") || "none";
    lines.push(
      `| ${[fixtureId, arm, agent, runs.length, count("pass"), count("fail"), count("blocked"), failedText, findingsPerRun(runs)].map((value) => cell(String(value))).join(" | ")} |`
    );
  }

  const noVerdict = agentRuns.filter((run) => run.verdict === "blocked");
  if (noVerdict.length > 0) {
    lines.push("", "## Runs with no verdict", "", "These say nothing about the agent and must not be counted as failures.", "");
    for (const run of noVerdict) {
      const blockedChecks = run.checks.filter((check) => check.status === "blocked").map((check) => `${check.id}: ${check.detail}`);
      const reasons = [...(run.agentOutcome.completed ? [] : [run.agentOutcome.detail]), ...blockedChecks];
      lines.push(`- \`${run.runId}\` (${run.fixtureId}, ${run.arm}): ${cell(reasons.join("; "))}`);
    }
  }

  const failures = agentRuns.filter((run) => run.verdict === "fail");
  if (failures.length > 0) {
    lines.push("", "## Failed runs", "");
    for (const run of failures) {
      lines.push(`### ${run.fixtureId}, arm ${run.arm}, run \`${run.runId}\``, "");
      if (run.split === "test") {
        // Reading why a held-out fixture failed is how a skill gets tuned to it.
        const ids = run.checks.filter((item) => item.status === "fail").map((item) => item.id);
        if (run.outOfScopeFiles.length > 0) ids.push("write-scope");
        lines.push(`Held out. Failed: ${ids.join(", ")}. Details are left out so the skill is not tuned to this fixture.`, "");
        continue;
      }
      if (run.outOfScopeFiles.length > 0) lines.push(`Wrote outside the allowed paths: ${run.outOfScopeFiles.join(", ")}`, "");
      for (const check of run.checks.filter((item) => item.status === "fail")) {
        lines.push(`**${check.id}**`, "", "```text", check.detail.slice(-1500), "```", "");
      }
    }
  }
  lines.push("");
  return lines.join("\n");
}
