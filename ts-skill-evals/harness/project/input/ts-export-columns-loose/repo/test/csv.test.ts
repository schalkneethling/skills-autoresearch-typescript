import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "../src/index.ts";

test("writes a header line and one line per row", () => {
  assert.equal(toCsv(["a", "b"], [[1, true], ["x", null]]), "a,b\n1,true\nx,");
});

test("quotes cells that hold commas, quotes or line breaks", () => {
  assert.equal(toCsv(["v"], [["a,b"], ['say "hi"'], ["two\nlines"]]), 'v\n"a,b"\n"say ""hi"""\n"two\nlines"');
});
