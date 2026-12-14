import { groupBy } from "../src/index.ts";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
function expectTrue<T extends true>(): void {}

interface Order {
  id: number;
  reference: string | number;
  customer: string;
  status: "open" | "closed";
  express: boolean;
  tags: string[];
  shippedAt: Date;
  note: string | null;
}

declare const orders: Order[];
declare const frozenOrders: readonly Order[];

// Properties of type string, number, string | number, and a string-literal union are valid keys.
// The item type is inferred, and each group is a mutable array of that item type.
const byCustomer = groupBy(orders, "customer");
const byId = groupBy(orders, "id");
const byReference = groupBy(orders, "reference");
const byStatus = groupBy(orders, "status");
expectTrue<Equal<typeof byCustomer, Record<string, Order[]>>>();
expectTrue<Equal<typeof byId, Record<string, Order[]>>>();
expectTrue<Equal<typeof byReference, Record<string, Order[]>>>();
expectTrue<Equal<typeof byStatus, Record<string, Order[]>>>();

// A readonly array is accepted and gives the same result type.
const fromFrozen = groupBy(frozenOrders, "customer");
expectTrue<Equal<typeof fromFrozen, Record<string, Order[]>>>();

// An item type that is written inline is inferred too.
const fromLiterals = groupBy([{ kind: "a", size: 1 }], "kind");
expectTrue<Equal<typeof fromLiterals, Record<string, { kind: string; size: number }[]>>>();

// The groups hold Order values, not any.
// @ts-expect-error `nonexistent` is not a property of Order
byCustomer["ada"]?.[0]?.nonexistent;

// Properties whose type is not assignable to string | number are rejected.
// @ts-expect-error express is a boolean
groupBy(orders, "express");
// @ts-expect-error tags is an array
groupBy(orders, "tags");
// @ts-expect-error shippedAt is a Date
groupBy(orders, "shippedAt");
// @ts-expect-error note is string | null
groupBy(orders, "note");

// A name the item type does not have is rejected, for a mutable and a readonly array.
// @ts-expect-error Order has no property named missing
groupBy(orders, "missing");
// @ts-expect-error Order has no property named missing
groupBy(frozenOrders, "missing");

// A key is required.
// @ts-expect-error the key argument is missing
groupBy(orders);
