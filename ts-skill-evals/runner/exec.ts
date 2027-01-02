import { spawn } from "node:child_process";
import type { Command } from "./types.ts";

export interface ExecResult {
  /** The exit code, or null when the program never started, was killed, or timed out. */
  exitCode: number | null;
  timedOut: boolean;
  /** Set when the program could not be started at all, for example because it is not installed. */
  startError: string | null;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface ExecOptions {
  cwd: string;
  timeoutSeconds: number;
  /** Extra environment variables, added to the runner's own. */
  env?: Readonly<Record<string, string>>;
  /** Passes the runner's sign-in credentials to the program. Only the agent itself needs them. */
  inheritCredentials?: boolean;
  /** Text written to the program's standard input. */
  input?: string;
}

/** Keeps the end of long output, which is where compilers and test runners put their summary. */
const MAX_CAPTURED_CHARS = 200_000;

function keepEnd(current: string, chunk: string): string {
  const joined = current + chunk;
  return joined.length <= MAX_CAPTURED_CHARS ? joined : joined.slice(-MAX_CAPTURED_CHARS);
}

/** Sign-in credentials Claude Code reads from the environment. */
export const CREDENTIAL_VARIABLES = ["CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY"] as const;

/**
 * Node sets this in every process that `node --test` starts. A `node --test` check that inherits it reports
 * to the outer test runner and exits with 0 even when a test fails, so a failing check would read as a pass.
 */
const TEST_RUNNER_CONTEXT = "NODE_TEST_CONTEXT";

/**
 * The environment a child process starts with. Fixture set-up and check commands run code the
 * fixture supplies, so they do not receive the credentials the runner was started with. No child
 * receives Node's test-runner context, so a check gives the same verdict when the runner is started from a test.
 */
export function childEnv(
  own: NodeJS.ProcessEnv,
  options: Pick<ExecOptions, "env" | "inheritCredentials">
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...own };
  delete env[TEST_RUNNER_CONTEXT];
  if (options.inheritCredentials !== true) {
    for (const name of CREDENTIAL_VARIABLES) delete env[name];
  }
  return { ...env, ...options.env };
}

/** Runs a command without a shell and always resolves; the result says what happened. */
export function exec(command: Command, options: ExecOptions): Promise<ExecResult> {
  const [program, ...args] = command;
  const started = Date.now();
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;

    const child = spawn(program, args, {
      cwd: options.cwd,
      env: childEnv(process.env, options),
      shell: false,
      stdio: ["pipe", "pipe", "pipe"]
    });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, options.timeoutSeconds * 1000);

    const finish = (exitCode: number | null, startError: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ exitCode, timedOut, startError, stdout, stderr, durationMs: Date.now() - started });
    };

    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout = keepEnd(stdout, chunk)));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr = keepEnd(stderr, chunk)));
    child.on("error", (error) => finish(null, error.message));
    child.on("close", (code) => finish(timedOut ? null : code, null));
    // A program that exits before reading its input closes the pipe; that is not our failure.
    child.stdin.on("error", () => {});
    child.stdin.end(options.input ?? "");
  });
}

/** The last `maxChars` of a command's combined output, for logs. */
export function outputTail(result: ExecResult, maxChars = 2_000): string {
  const combined = [result.stdout.trim(), result.stderr.trim()].filter(Boolean).join("\n");
  return combined.length <= maxChars ? combined : `[earlier output cut]\n${combined.slice(-maxChars)}`;
}
