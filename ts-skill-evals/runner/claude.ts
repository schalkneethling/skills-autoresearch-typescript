import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { exec, outputTail } from "./exec.ts";
import type { Agent, AgentRun } from "./run.ts";
import type { AgentUsage, Command } from "./types.ts";

export interface ClaudeOptions {
  /** A model alias or full model name, passed to `--model`. */
  model: string;
  /** Passed to `--effort`. */
  effort: "low" | "medium" | "high" | "xhigh" | "max";
  /** Passed to `--max-budget-usd`. Claude Code stops the run once spend passes this. */
  maxBudgetUsd: number;
  /** The runner kills the process after this long. */
  timeoutSeconds: number;
  /** Skill names the arm installs. The run is refused as contaminated unless exactly these are added. */
  expectedSkills: readonly string[];
}

/**
 * What the agent may do without asking. With `--permission-mode dontAsk`, anything else is denied
 * and shows up in the result's `permission_denials`.
 *
 * Bash is allowed whole. A list of allowed programs (`Bash(npm *)` and so on) denied chained
 * commands such as `npm test 2>&1 | tail -20` and anything in a subshell, and an agent whose test
 * command was denied finished without running its tests, which made it fail for the runner's
 * reason and not its own. The list gave little protection anyway, because `node` runs any code.
 */
const ALLOWED_TOOLS = ["Read", "Edit", "Write", "Glob", "Grep", "Bash"] as const;

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function numberOr(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** What Claude Code said it loaded at start-up, taken from the stream's `system`/`init` event. */
export interface ClaudeInit {
  model: string;
  outputStyle: string;
  skills: string[];
  /** Plugin sources, such as `cc-plugin-privacy@builtin`. */
  pluginSources: string[];
  mcpServers: number;
}

export interface ClaudeResult {
  isError: boolean;
  /** The final message, or the error text when `isError` is true. */
  text: string;
  usage: AgentUsage;
  permissionDenials: number;
}

export interface ClaudeStream {
  init: ClaudeInit | null;
  result: ClaudeResult | null;
}

/** Reads the output of `claude -p --output-format stream-json --verbose`: one JSON event per line. */
export function parseStream(stdout: string): ClaudeStream {
  const stream: ClaudeStream = { init: null, result: null };
  for (const line of stdout.split("\n")) {
    if (line.trim() === "") continue;
    let event: unknown;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (!isObject(event)) continue;

    if (event["type"] === "system" && event["subtype"] === "init") {
      const plugins = Array.isArray(event["plugins"]) ? event["plugins"] : [];
      stream.init = {
        model: typeof event["model"] === "string" ? event["model"] : "",
        outputStyle: typeof event["output_style"] === "string" ? event["output_style"] : "",
        skills: strings(event["skills"]),
        pluginSources: plugins.map((plugin) =>
          isObject(plugin) && typeof plugin["source"] === "string" ? plugin["source"] : "(unknown)"
        ),
        mcpServers: Array.isArray(event["mcp_servers"]) ? event["mcp_servers"].length : 0
      };
    }

    if (event["type"] === "result") {
      let inputTokens = 0;
      let outputTokens = 0;
      const modelUsage = isObject(event["modelUsage"]) ? Object.values(event["modelUsage"]) : [];
      for (const usage of modelUsage) {
        if (!isObject(usage)) continue;
        // Cached input is still input the model read, so all three count towards the run's size.
        inputTokens +=
          (numberOr(usage["inputTokens"]) ?? 0) +
          (numberOr(usage["cacheReadInputTokens"]) ?? 0) +
          (numberOr(usage["cacheCreationInputTokens"]) ?? 0);
        outputTokens += numberOr(usage["outputTokens"]) ?? 0;
      }
      const usage: AgentUsage = { inputTokens, outputTokens };
      const costUsd = numberOr(event["total_cost_usd"]);
      if (costUsd !== undefined) usage.costUsd = costUsd;
      const turns = numberOr(event["num_turns"]);
      if (turns !== undefined) usage.turns = turns;
      stream.result = {
        // `subtype` can read "success" on a failed run, so `is_error` is the field that decides.
        isError: event["is_error"] === true,
        // Some errors, such as running out of budget, carry no message. The subtype is then the only reason given.
        text:
          typeof event["result"] === "string" && event["result"] !== ""
            ? event["result"]
            : event["is_error"] === true && typeof event["subtype"] === "string"
              ? `(no message; result subtype: ${event["subtype"]})`
              : "",
        usage,
        permissionDenials: Array.isArray(event["permission_denials"]) ? event["permission_denials"].length : 0
      };
    }
  }
  return stream;
}

/**
 * Reasons the run did not start from a clean Claude Code, so its result says nothing about the arm.
 * `baselineSkills` is what a fresh configuration directory loads with no arm installed.
 */
export function contamination(
  init: ClaudeInit,
  baselineSkills: readonly string[],
  expectedSkills: readonly string[]
): string[] {
  const problems: string[] = [];
  if (init.outputStyle !== "default") problems.push(`output style is "${init.outputStyle}", not "default"`);
  if (init.mcpServers > 0) problems.push(`${init.mcpServers} MCP server(s) loaded`);
  const foreignPlugins = init.pluginSources.filter((source) => !source.endsWith("@builtin"));
  if (foreignPlugins.length > 0) problems.push(`plugins loaded: ${foreignPlugins.join(", ")}`);
  const added = init.skills.filter((skill) => !baselineSkills.includes(skill)).sort();
  const expected = [...expectedSkills].sort();
  if (JSON.stringify(added) !== JSON.stringify(expected)) {
    problems.push(`skills added: ${added.join(", ") || "none"}; expected: ${expected.join(", ") || "none"}`);
  }
  return problems;
}

function command(options: ClaudeOptions, extra: readonly string[]): Command {
  return [
    "claude",
    "--print",
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
    "--setting-sources",
    "project",
    "--strict-mcp-config",
    "--model",
    options.model,
    "--effort",
    options.effort,
    "--max-budget-usd",
    String(options.maxBudgetUsd),
    ...extra
  ];
}

/**
 * The most the start-up probe may spend. A probe that runs out of budget blocks the run, and 0.05 USD was too
 * little for the most expensive model, so this leaves room. A run records what its probe cost as `probeCostUsd`.
 */
export const PROBE_BUDGET_USD = 0.25;

/** What the start-up probe found: the skills loaded by default, or why it could not tell. */
type Baseline = ({ skills: string[] } | { problem: string }) & { costUsd: number | undefined };

/** Adds the probe's cost to a run's usage. A run that was blocked has still spent this money. */
export function withProbeCost(usage: AgentUsage, probeCostUsd: number | undefined): AgentUsage {
  return probeCostUsd === undefined ? usage : { ...usage, probeCostUsd };
}

/** Asks a fresh, empty-toolbox Claude Code what it loads by default. Reads start-up only; the reply is discarded. */
async function baselineSkills(options: ClaudeOptions, configDir: string, cwd: string): Promise<Baseline> {
  const probe = await exec(command({ ...options, maxBudgetUsd: PROBE_BUDGET_USD }, ["--tools", ""]), {
    cwd,
    timeoutSeconds: 120,
    env: { CLAUDE_CONFIG_DIR: configDir },
    inheritCredentials: true,
    input: "Reply with the single word: ok"
  });
  const { init, result } = parseStream(probe.stdout);
  // A probe that fails has usually still been charged for, so its cost is reported either way.
  const costUsd = result?.usage.costUsd;
  if (init === null) {
    return { problem: `Claude Code printed no start-up event: ${probe.startError ?? outputTail(probe, 400)}`, costUsd };
  }
  if (result?.isError) return { problem: `Claude Code could not run: ${result.text}`, costUsd };
  return { skills: init.skills, costUsd };
}

/**
 * Runs Claude Code headless in the workspace.
 *
 * Each run gets a new, empty configuration directory, because the user's own one adds their
 * output style, plugins and skills to every run. An empty one is signed out, so the environment
 * the runner is started in must carry credentials Claude Code accepts without a sign-in.
 */
export function claudeAgent(options: ClaudeOptions): Agent {
  return {
    name: `claude:${options.model}:${options.effort}`,
    run: async (workspace, task): Promise<AgentRun> => {
      const started = Date.now();
      const scratch = await mkdtemp(join(tmpdir(), "ts-skill-evals-claude-"));
      let probeCostUsd: number | undefined;
      // `usage` is what the agent had spent when the run was blocked, when Claude Code reported it.
      const blocked = (detail: string, artifacts: Record<string, string> = {}, usage: AgentUsage = {}): AgentRun => ({
        outcome: { completed: false, detail, durationMs: Date.now() - started, usage: withProbeCost(usage, probeCostUsd) },
        artifacts
      });
      try {
        // The baseline is read from an empty directory, so the arm's own skills are not in it.
        const baseline = await baselineSkills(options, join(scratch, "probe-config"), scratch);
        probeCostUsd = baseline.costUsd;
        if ("problem" in baseline) return blocked(baseline.problem);

        const run = await exec(
          command(options, ["--permission-mode", "dontAsk", "--allowedTools", ALLOWED_TOOLS.join(",")]),
          {
            cwd: workspace,
            timeoutSeconds: options.timeoutSeconds,
            env: { CLAUDE_CONFIG_DIR: join(scratch, "run-config") },
            inheritCredentials: true,
            input: task
          }
        );
        const artifacts = { "agent-stream.jsonl": run.stdout, "agent-stderr.txt": run.stderr };
        if (run.startError !== null) return blocked(`could not start claude: ${run.startError}`, artifacts);
        if (run.timedOut) return blocked(`timed out after ${options.timeoutSeconds} s`, artifacts);

        const { init, result } = parseStream(run.stdout);
        if (init === null || result === null) {
          return blocked(`Claude Code printed no ${init === null ? "start-up" : "result"} event`, artifacts);
        }
        const problems = contamination(init, baseline.skills, options.expectedSkills);
        if (problems.length > 0) return blocked(`not a clean run: ${problems.join("; ")}`, artifacts, result.usage);
        if (result.isError) return blocked(`Claude Code reported an error: ${result.text}`, artifacts, result.usage);

        return {
          outcome: {
            completed: true,
            detail: `model ${init.model}; ${result.permissionDenials} permission denial(s)`,
            durationMs: Date.now() - started,
            usage: withProbeCost(result.usage, probeCostUsd)
          },
          artifacts
        };
      } finally {
        await rm(scratch, { recursive: true, force: true });
      }
    }
  };
}
