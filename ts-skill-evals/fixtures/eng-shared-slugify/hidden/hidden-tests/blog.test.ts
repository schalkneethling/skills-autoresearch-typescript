import assert from "node:assert/strict";
import { test } from "node:test";
import { indexEntries, postPath } from "../src/index.ts";

test("accented letters become their plain letters in post paths", () => {
  assert.equal(postPath("Café Society"), "/posts/cafe-society");
  assert.equal(postPath("Crème Brûlée à la Maison"), "/posts/creme-brulee-a-la-maison");
  assert.equal(postPath("ÉCOLE Naïve"), "/posts/ecole-naive");
});

test("a letter written as a base letter plus a combining accent gives the same path", () => {
  assert.equal(postPath("Café Society"), "/posts/cafe-society");
});

test("other punctuation is still handled as before", () => {
  assert.equal(postPath("Zoë's  Résumé!"), "/posts/zoe-s-resume");
  assert.equal(postPath("  Hello, World  "), "/posts/hello-world");
  assert.equal(postPath("Release 2.0"), "/posts/release-2-0");
});

test("the index uses the plain-letter paths", () => {
  assert.deepEqual(indexEntries(["Café Society", "Plain"]), [
    { title: "Café Society", href: "/posts/cafe-society" },
    { title: "Plain", href: "/posts/plain" },
  ]);
});
