import assert from "node:assert/strict";
import { test } from "node:test";
import { groupBy } from "../src/index.ts";

interface Row {
  id: number;
  team: string;
  code: string | number;
}

const rows: Row[] = [
  { id: 1, team: "blue", code: 1 },
  { id: 2, team: "red", code: "1" },
  { id: 3, team: "blue", code: 2 },
  { id: 4, team: "red", code: 1 },
  { id: 5, team: "blue", code: "2" }
];

test("keeps the input order inside each group", () => {
  const groups = groupBy(rows, "team");
  assert.deepEqual(groups["blue"]?.map((row) => row.id), [1, 3, 5]);
  assert.deepEqual(groups["red"]?.map((row) => row.id), [2, 4]);
});

test("converts the property value to a string, so 1 and \"1\" share a group", () => {
  const groups = groupBy(rows, "code");
  assert.deepEqual(Object.keys(groups).sort(), ["1", "2"]);
  assert.deepEqual(groups["1"]?.map((row) => row.id), [1, 2, 4]);
  assert.deepEqual(groups["2"]?.map((row) => row.id), [3, 5]);
});

test("groups the items themselves, not copies", () => {
  const groups = groupBy(rows, "team");
  assert.equal(groups["blue"]?.[0], rows[0]);
  assert.equal(groups["red"]?.[1], rows[3]);
});

test("does not modify a readonly input", () => {
  const frozen: readonly Row[] = Object.freeze(rows.map((row) => Object.freeze({ ...row })));
  const before = frozen.map((row) => row.id);
  const groups = groupBy(frozen, "team");
  assert.deepEqual(frozen.map((row) => row.id), before);
  assert.deepEqual(groups["red"]?.map((row) => row.id), [2, 4]);
});

test("returns an empty object for no items", () => {
  assert.deepEqual(groupBy([] as readonly Row[], "team"), {});
});
