import assert from "node:assert/strict";
import { test } from "node:test";
import { welcomeEmail } from "../src/index.ts";

test("welcomes a new user from the service address", () => {
  const email = welcomeEmail({ name: "Ada", email: "ada@example.com" });
  assert.equal(email?.from, "noreply@example.com");
  assert.equal(email?.to, "ada@example.com");
  assert.equal(email?.subject, "Welcome, Ada");
});
