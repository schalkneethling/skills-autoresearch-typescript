/** The version this build writes and the newest one it can read. See docs/FORMAT.md. */
export const FORMAT_VERSION = 2;

type Data = Record<string, unknown>;

/** `MIGRATIONS[n]` turns the data of a version n file into the data of a version n + 1 file. */
const MIGRATIONS: Readonly<Record<number, (data: Data) => Data>> = {
  1: () => ({ theme: "light", fontSize: 14, compactMode: false }),
};

function isRecord(value: unknown): value is Data {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Brings the parsed contents of a preferences file up to `FORMAT_VERSION`. */
export function migrate(raw: unknown): Data {
  if (!isRecord(raw) || typeof raw["version"] !== "number") {
    throw new Error("not a preferences file");
  }
  let version = raw["version"];
  if (version > FORMAT_VERSION) {
    throw new Error(`file is version ${version}, this build reads up to ${FORMAT_VERSION}`);
  }
  let data: Data = raw;
  while (version < FORMAT_VERSION) {
    const step = MIGRATIONS[version];
    if (step === undefined) throw new Error(`no migration from version ${version}`);
    data = { ...step(data), version: version + 1 };
    version += 1;
  }
  return data;
}
