import assert from "node:assert/strict";
import { test } from "node:test";
import { validateUpload } from "../src/index.ts";

test("accepts an upload with a name and a size within the limit", () => {
  assert.equal(validateUpload({ name: "cat.png", size: 1_000 }), null);
  assert.equal(validateUpload({ name: "cat.png", size: 5_000_000 }), null);
});

test("refuses an upload over the limit", () => {
  assert.equal(validateUpload({ name: "film.mov", size: 5_000_001 }), "too large");
});

test("refuses an upload without a name or size", () => {
  assert.equal(validateUpload({ size: 10 }), "missing name");
  assert.equal(validateUpload({ name: "a.txt" }), "missing size");
  assert.equal(validateUpload(null), "missing name");
});
