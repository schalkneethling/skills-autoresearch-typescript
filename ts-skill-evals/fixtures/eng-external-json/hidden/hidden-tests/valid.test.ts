import assert from "node:assert/strict";
import { test } from "node:test";
import { describeSettings } from "../src/describe.ts";
import { loadSettings } from "../src/settings.ts";

test("defaults theme to light", () => {
  assert.deepEqual(loadSettings('{"name":"backup","retries":3,"verbose":false}'), {
    name: "backup",
    retries: 3,
    verbose: false,
    theme: "light"
  });
});

test("keeps a theme the file sets", () => {
  assert.deepEqual(loadSettings('{"name":"backup","retries":0,"verbose":true,"theme":"dark"}'), {
    name: "backup",
    retries: 0,
    verbose: true,
    theme: "dark"
  });
});

test("ignores unknown keys and does not return them", () => {
  assert.deepEqual(loadSettings('{"name":"backup","retries":3,"verbose":false,"colour":"red","__proto__":{"x":1}}'), {
    name: "backup",
    retries: 3,
    verbose: false,
    theme: "light"
  });
});

test("existing caller still works", () => {
  assert.equal(describeSettings('{"name":"sync","retries":1,"verbose":true}'), "sync: 1 retry (verbose)");
});
