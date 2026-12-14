import assert from "node:assert/strict";
import { test } from "node:test";
import { isJsonValue, Store } from "../src/index.ts";

test("accepts every kind of JSON value", () => {
  const values: unknown[] = [
    null,
    "",
    "text",
    0,
    -12.5,
    1e21,
    true,
    false,
    [],
    {},
    [1, "a", null, [true, []]],
    { a: { b: [1, { c: null }] }, d: "" },
  ];
  for (const value of values) {
    assert.equal(isJsonValue(value), true, JSON.stringify(value));
  }
});

test("rejects values JSON has no form for", () => {
  const values: unknown[] = [undefined, 10n, Symbol("s"), () => 1, function named() {}];
  for (const value of values) {
    assert.equal(isJsonValue(value), false, String(value));
  }
});

test("rejects numbers JSON turns into null", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    assert.equal(isJsonValue(value), false, String(value));
  }
});

test("rejects objects that are not plain data", () => {
  const values: unknown[] = [new Date(0), new Map([["a", 1]]), new Set([1]), /x/, new Error("x")];
  for (const value of values) {
    assert.equal(isJsonValue(value), false, Object.prototype.toString.call(value));
  }
});

test("rejects a value that is not JSON at any depth", () => {
  const values: unknown[] = [
    { a: undefined },
    [undefined],
    { a: () => 1 },
    { a: [1, { b: Number.NaN }] },
    [[["deep", 10n]]],
    { when: new Date(0) },
  ];
  for (const value of values) {
    assert.equal(isJsonValue(value), false);
  }
});

test("returns false for a value that contains itself, without throwing", () => {
  const object: Record<string, unknown> = { name: "loop" };
  object["self"] = object;
  const list: unknown[] = [1];
  list.push([list]);
  assert.equal(isJsonValue(object), false);
  assert.equal(isJsonValue(list), false);
});

test("accepts the same object used twice, because that is not a loop", () => {
  const shared = { id: 1 };
  assert.equal(isJsonValue([shared, shared]), true);
  assert.equal(isJsonValue({ first: shared, second: { again: shared } }), true);
});

test("the store refuses what the guard refuses", () => {
  const store = new Store();
  // A solution may narrow what save accepts, so the bad value goes in the way an untyped caller would pass it.
  const saveUntyped = store.save.bind(store) as (name: string, value: unknown) => void;
  assert.throws(() => saveUntyped("when", { at: new Date(0) }), TypeError);
  store.save("ok", { at: "1970-01-01" });
  assert.deepEqual(store.load("ok"), { at: "1970-01-01" });
});
