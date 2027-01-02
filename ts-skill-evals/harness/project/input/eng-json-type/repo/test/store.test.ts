import assert from "node:assert/strict";
import { test } from "node:test";
import { isJsonValue, Store } from "../src/index.ts";

test("stores and loads a value", () => {
  const store = new Store();
  store.save("profile", { name: "Ada", tags: ["admin", "staff"], manager: null });
  assert.deepEqual(store.load("profile"), { name: "Ada", tags: ["admin", "staff"], manager: null });
});

test("loads undefined for a name that was never stored", () => {
  assert.equal(new Store().load("missing"), undefined);
});

test("simple values are JSON values", () => {
  for (const value of [null, "text", 12, false, [], {}]) {
    assert.equal(isJsonValue(value), true);
  }
});

test("undefined is not a JSON value and cannot be stored", () => {
  assert.equal(isJsonValue(undefined), false);
  assert.throws(() => new Store().save("nothing", undefined), TypeError);
});
