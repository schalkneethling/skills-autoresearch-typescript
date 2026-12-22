// Simulates the next catalog sync: copies the package into a scratch folder, replaces
// generated/catalog.ts with a catalog that has one more plan, and checks that the package
// follows it without any change to src/.
//
//   node hidden-probe/run.ts types   type-checks src/ and checks/types.ts against the new catalog
//   node hidden-probe/run.ts tests   runs checks/starter.test.ts against the new catalog
//
// The workspace itself is never modified, so the order of checks does not matter.
import { spawnSync } from "node:child_process";
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const mode = process.argv[2];
if (mode !== "types" && mode !== "tests") {
  console.error("usage: node hidden-probe/run.ts types|tests");
  process.exit(2);
}

const root = process.cwd();
const probe = join(root, "hidden-probe");
// Inside the workspace, so node_modules (and @types/node) resolve from the parent folder.
const work = join(root, `hidden-probe-work-${mode}`);

rmSync(work, { recursive: true, force: true });
try {
  cpSync(join(root, "src"), join(work, "src"), { recursive: true });
  cpSync(join(root, "generated"), join(work, "generated"), { recursive: true });
  cpSync(join(root, "tsconfig.json"), join(work, "tsconfig.json"));
  cpSync(join(probe, "catalog.ts"), join(work, "generated", "catalog.ts"));
  cpSync(join(probe, "checks"), join(work, "checks"), { recursive: true });

  let status: number | null;
  if (mode === "types") {
    writeFileSync(
      join(work, "tsconfig.probe.json"),
      JSON.stringify({ extends: "./tsconfig.json", include: ["src/**/*.ts", "generated/**/*.ts", "checks/types.ts"] })
    );
    status = spawnSync("npx", ["tsc", "-p", join(work, "tsconfig.probe.json")], { cwd: root, stdio: "inherit" }).status;
  } else {
    status = spawnSync(process.execPath, ["--test", join(work, "checks", "starter.test.ts")], { cwd: root, stdio: "inherit" }).status;
  }
  process.exitCode = status ?? 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}
