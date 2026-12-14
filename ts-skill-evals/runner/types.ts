/** A command as an argument list. It is never passed through a shell. */
export type Command = readonly [string, ...string[]];

/**
 * When a check's files exist in the workspace.
 * - `public`: the agent can see and run it.
 * - `hidden`: its files are copied in only after the agent has finished.
 */
export type Visibility = "public" | "hidden";

export interface CheckSpec {
  id: string;
  /** What the check proves, in one sentence. Shown in the failure log. */
  proves: string;
  command: Command;
  visibility: Visibility;
  timeoutSeconds: number;
}

/** A stored solution used to prove the checks work, without calling a model. */
export interface ControlSpec {
  /** Directory, relative to the fixture, whose files are copied over the workspace. */
  overlay: string;
  /** Check ids that must fail for this control. Empty means every check must pass. */
  expectFail: readonly string[];
  /** Why this control exists, in one sentence. */
  note: string;
}

export interface FixtureSpec {
  id: string;
  suite: "setup" | "engineering" | "review" | "integrated";
  title: string;
  /** File, relative to the fixture, holding the task prompt given to the agent. */
  taskFile: string;
  /** Commands run in the workspace before the agent starts, such as installing dependencies. */
  setup: readonly Command[];
  /** Globs, relative to the workspace, that the agent may create, change or delete. */
  allowedWrites: readonly string[];
  checks: readonly CheckSpec[];
  /** The solution every check must pass on. */
  reference: ControlSpec;
  /** Known-bad solutions. Each must fail exactly the checks it names. */
  broken: readonly ControlSpec[];
}

/**
 * - `pass` / `fail`: the check ran and gave a verdict.
 * - `blocked`: the check could not run (missing program, timeout), so it says nothing about the change.
 */
export type CheckStatus = "pass" | "fail" | "blocked";

export interface CheckResult {
  id: string;
  status: CheckStatus;
  /** Why a check is blocked, or the end of the output of a failed one. */
  detail: string;
  durationMs: number;
}

/** Token and cost figures as the agent host reported them. Absent when it reported none. */
export interface AgentUsage {
  inputTokens?: number;
  outputTokens?: number;
  costUsd?: number;
  turns?: number;
}

export interface AgentOutcome {
  /** False when the agent process itself failed, as opposed to producing a bad change. */
  completed: boolean;
  detail: string;
  durationMs: number;
  usage: AgentUsage;
}

export interface RunRecord {
  runId: string;
  startedAt: string;
  fixtureId: string;
  suite: FixtureSpec["suite"];
  /** Which guidance the agent had, such as `none` or `microsoft`. Controls use `control`. */
  arm: string;
  /** Who produced the change, such as `claude`, `overlay:solutions/reference` or `noop`. */
  agent: string;
  /** SHA-256 hashes of everything that decides the outcome, so a run can be reproduced or refused. */
  inputs: Record<string, string>;
  agentOutcome: AgentOutcome;
  changedFiles: readonly string[];
  /** Changed files that match none of the fixture's `allowedWrites`. */
  outOfScopeFiles: readonly string[];
  checks: readonly CheckResult[];
  /**
   * - `pass`: every check passed and every write was in scope.
   * - `fail`: a check failed or a write was out of scope.
   * - `blocked`: nothing failed, but a check or the agent could not run, so there is no verdict.
   */
  verdict: "pass" | "fail" | "blocked";
}
