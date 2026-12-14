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
  /** Text written to the program's standard input. */
  input?: string;
}

/** Keeps the end of long output, which is where compilers and test runners put their summary. */
const MAX_CAPTURED_CHARS = 200_000;

function keepEnd(current: string, chunk: string): string {
  const joined = current + chunk;
  return joined.length <= MAX_CAPTURED_CHARS ? joined : joined.slice(-MAX_CAPTURED_CHARS);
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
      env: { ...process.env, ...options.env },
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
