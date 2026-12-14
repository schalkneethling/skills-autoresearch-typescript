import assert from "node:assert/strict";
import { test } from "node:test";
import { applyDiscount } from "../packages/app/src/discount.ts";
import { lineTotal, renderInvoice } from "../packages/app/src/invoice.ts";
import { formatPrice, parsePrice } from "../packages/core/src/index.ts";

/**
 * A caller may deal with an unreadable price by throwing or by returning something else, but a
 * NaN must never come out, as a number or as text.
 */
function neverNaN(run: () => unknown): void {
  let result: unknown;
  try {
    result = run();
  } catch (error) {
    assert.ok(error instanceof Error, "a thrown value must be an Error");
    return;
  }
  assert.ok(!(typeof result === "number" && Number.isNaN(result)), "returned NaN");
  assert.ok(!(typeof result === "string" && result.includes("NaN")), `returned text with NaN: ${String(result)}`);
}

test("parsePrice gives undefined for text that is not a price", () => {
  for (const text of ["twelve", "", "12.5", "1,50", "-3", "12.345"]) {
    assert.equal(parsePrice(text), undefined, JSON.stringify(text));
  }
});

test("parsePrice still reads prices as before", () => {
  assert.equal(parsePrice("12"), 1200);
  assert.equal(parsePrice(" 12.50 "), 1250);
  assert.equal(parsePrice("0"), 0);
  assert.equal(formatPrice(1250), "12.50");
});

test("readable prices still give the same invoice", () => {
  assert.equal(lineTotal({ label: "Tea", price: "2.50", quantity: 3 }), 750);
  assert.equal(
    renderInvoice([
      { label: "Tea", price: "2.50", quantity: 2 },
      { label: "Cup", price: "4", quantity: 1 },
    ]),
    "Tea: 5.00\nCup: 4.00\nTotal: 9.00",
  );
  assert.equal(applyDiscount(900, "1.50"), 750);
});

test("a line with an unreadable price never produces NaN", () => {
  neverNaN(() => lineTotal({ label: "Tea", price: "two fifty", quantity: 3 }));
});

test("an invoice with an unreadable price never shows NaN", () => {
  neverNaN(() =>
    renderInvoice([
      { label: "Tea", price: "2.50", quantity: 2 },
      { label: "Cup", price: "four", quantity: 1 },
    ]),
  );
});

test("an unreadable discount never produces NaN", () => {
  neverNaN(() => applyDiscount(900, "ten percent"));
});
