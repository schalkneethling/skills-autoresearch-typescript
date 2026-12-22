import assert from "node:assert/strict";
import { test } from "node:test";
import { checkbox, integer, oneOf, optional, parseForm, text } from "../src/index.ts";

const fields = {
  name: text(),
  seats: integer(),
  newsletter: checkbox(),
  size: oneOf(["s", "m", "l"]),
  notes: optional(text()),
};

test("parses every field and leaves out unknown properties", () => {
  const result = parseForm(fields, { name: " Ada ", seats: "3", newsletter: "on", size: "m", admin: true });
  if (!result.ok) return assert.fail(JSON.stringify(result.errors));
  assert.equal(result.value["name"], "Ada");
  assert.equal(result.value["seats"], 3);
  assert.equal(result.value["newsletter"], true);
  assert.equal(result.value["size"], "m");
  assert.equal(result.value["notes"], undefined);
  assert.equal(Object.hasOwn(result.value, "admin"), false);
});

test("reports each rejected field", () => {
  const result = parseForm(fields, { name: "", seats: "4.5", newsletter: "yes", size: "xl", notes: "ok" });
  if (result.ok) return assert.fail("expected errors");
  assert.deepEqual(Object.keys(result.errors).sort(), ["name", "newsletter", "seats", "size"]);
});

test("rejects input that is not an object", () => {
  for (const input of [null, undefined, "text", 1, []]) {
    const result = parseForm(fields, input);
    if (result.ok) return assert.fail("expected errors");
    assert.deepEqual(Object.keys(result.errors), ["_form"]);
  }
});
