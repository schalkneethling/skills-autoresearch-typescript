import assert from "node:assert/strict";
import { test } from "node:test";
import { logLine } from "../src/index.ts";

test("logs the type and tracking number of a delivery", () => {
  const body = JSON.stringify({ type: "parcel.delivered", tracking: "SP100", at: "2026-03-02T14:05:00Z", signedBy: null });
  assert.equal(logLine(body), "carrier: parcel.delivered SP100");
});

test("logs a delivery it cannot read", () => {
  assert.equal(logLine("{not json"), "carrier: unreadable delivery");
});
