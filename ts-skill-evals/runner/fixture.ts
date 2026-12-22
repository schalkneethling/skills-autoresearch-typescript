import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CheckSpec, Command, ControlSpec, FixtureSpec, Visibility } from "./types.ts";

const SUITES = ["setup", "engineering", "review", "integrated"] as const;
const VISIBILITIES = ["public", "hidden"] as const;
const SPLITS = ["train", "test"] as const;

/**
 * The id a control uses to say "this solution writes outside `allowedWrites`".
 * The runner applies that rule to every run, so no fixture declares it as a check.
 */
export const WRITE_SCOPE = "write-scope";

/** Thrown when `fixture.json` does not have the shape the runner needs. */
export class FixtureError extends Error {
  override name = "FixtureError";
}

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function object(value: unknown, where: string): JsonObject {
  if (!isObject(value)) throw new FixtureError(`${where} must be an object`);
  return value;
}

function text(value: unknown, where: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new FixtureError(`${where} must be a non-empty string`);
  }
  return value;
}

function list(value: unknown, where: string): unknown[] {
  if (!Array.isArray(value)) throw new FixtureError(`${where} must be an array`);
  return value;
}

function oneOf<const T extends string>(value: unknown, options: readonly T[], where: string): T {
  const found = options.find((option) => option === value);
  if (found === undefined) throw new FixtureError(`${where} must be one of: ${options.join(", ")}`);
  return found;
}

function command(value: unknown, where: string): Command {
  const parts = list(value, where).map((part, index) => text(part, `${where}[${index}]`));
  const [program, ...args] = parts;
  if (program === undefined) throw new FixtureError(`${where} must name a program`);
  return [program, ...args];
}

function check(value: unknown, where: string): CheckSpec {
  const raw = object(value, where);
  const timeoutSeconds = raw["timeoutSeconds"];
  if (typeof timeoutSeconds !== "number" || !Number.isFinite(timeoutSeconds) || timeoutSeconds <= 0) {
    throw new FixtureError(`${where}.timeoutSeconds must be a positive number`);
  }
  const visibility: Visibility = oneOf(raw["visibility"], VISIBILITIES, `${where}.visibility`);
  return {
    id: text(raw["id"], `${where}.id`),
    proves: text(raw["proves"], `${where}.proves`),
    command: command(raw["command"], `${where}.command`),
    visibility,
    timeoutSeconds
  };
}

function control(value: unknown, where: string, checkIds: ReadonlySet<string>): ControlSpec {
  const raw = object(value, where);
  const expectFail = list(raw["expectFail"], `${where}.expectFail`).map((id, index) =>
    text(id, `${where}.expectFail[${index}]`)
  );
  for (const id of expectFail) {
    if (id !== WRITE_SCOPE && !checkIds.has(id)) {
      throw new FixtureError(`${where}.expectFail names an unknown check: ${id}`);
    }
  }
  return {
    overlay: text(raw["overlay"], `${where}.overlay`),
    expectFail,
    note: text(raw["note"], `${where}.note`)
  };
}

/** Turns parsed JSON into a `FixtureSpec`, or throws a `FixtureError` naming the first bad field. */
export function parseFixture(value: unknown): FixtureSpec {
  const raw = object(value, "fixture");
  const checks = list(raw["checks"], "checks").map((item, index) => check(item, `checks[${index}]`));
  if (checks.length === 0) throw new FixtureError("checks must hold at least one check");
  const checkIds = new Set(checks.map((item) => item.id));
  if (checkIds.size !== checks.length) throw new FixtureError("checks must have unique ids");
  if (checkIds.has(WRITE_SCOPE)) throw new FixtureError(`${WRITE_SCOPE} is reserved; rename that check`);

  const reference = control(raw["reference"], "reference", checkIds);
  if (reference.expectFail.length > 0) throw new FixtureError("reference.expectFail must be empty");

  const broken = list(raw["broken"], "broken").map((item, index) => control(item, `broken[${index}]`, checkIds));
  for (const [index, item] of broken.entries()) {
    if (item.expectFail.length === 0) throw new FixtureError(`broken[${index}].expectFail must name a check`);
  }
  const unproven = checks.filter((item) => !broken.some((bad) => bad.expectFail.includes(item.id)));
  if (unproven.length > 0) {
    throw new FixtureError(
      `every check needs a broken control that fails it; missing for: ${unproven.map((item) => item.id).join(", ")}`
    );
  }

  return {
    id: text(raw["id"], "id"),
    suite: oneOf(raw["suite"], SUITES, "suite"),
    title: text(raw["title"], "title"),
    // A fixture is readable by default; holding one out is a deliberate choice.
    split: raw["split"] === undefined ? "train" : oneOf(raw["split"], SPLITS, "split"),
    taskFile: text(raw["taskFile"], "taskFile"),
    setup: list(raw["setup"], "setup").map((item, index) => command(item, `setup[${index}]`)),
    allowedWrites: list(raw["allowedWrites"], "allowedWrites").map((item, index) =>
      text(item, `allowedWrites[${index}]`)
    ),
    checks,
    reference,
    broken
  };
}

export async function loadFixture(fixtureDir: string): Promise<FixtureSpec> {
  const path = join(fixtureDir, "fixture.json");
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    throw new FixtureError(`cannot read ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  return parseFixture(parsed);
}
