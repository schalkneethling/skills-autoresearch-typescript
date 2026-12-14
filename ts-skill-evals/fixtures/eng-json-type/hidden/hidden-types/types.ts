import { isJsonValue, type JsonValue } from "../src/index.ts";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type IsAny<T> = 0 extends 1 & T ? true : false;
function expectTrue<T extends true>(): void {}
function use(...values: unknown[]): void {
  void values;
}

// JsonValue is a real type, not any and not unknown.
expectTrue<Equal<IsAny<JsonValue>, false>>();
expectTrue<Equal<unknown extends JsonValue ? true : false, false>>();

// isJsonValue is a type guard for JsonValue.
declare const candidate: unknown;
if (isJsonValue(candidate)) {
  expectTrue<Equal<typeof candidate, JsonValue>>();
}

// Every kind of JSON value is assignable, at any depth.
const fromNull: JsonValue = null;
const fromText: JsonValue = "text";
const fromNumber: JsonValue = 12;
const fromBoolean: JsonValue = true;
const fromList: JsonValue = [1, "a", null, [true, []]];
const fromObject: JsonValue = { a: { b: [1, { c: null }] }, d: "" };
type Profile = { name: string; tags: string[]; manager: { name: string } | null };
declare const profile: Profile;
const fromAlias: JsonValue = profile;
use(fromNull, fromText, fromNumber, fromBoolean, fromList, fromObject, fromAlias);

// Values JSON has no form for are not assignable.
// @ts-expect-error undefined is not a JSON value
const fromUndefined: JsonValue = undefined;
// @ts-expect-error a bigint is not a JSON value
const fromBigint: JsonValue = 10n;
// @ts-expect-error a symbol is not a JSON value
const fromSymbol: JsonValue = Symbol("s");
// @ts-expect-error a function is not a JSON value
const fromFunction: JsonValue = () => 1;
use(fromUndefined, fromBigint, fromSymbol, fromFunction);

// Objects that are not plain data are not assignable.
// @ts-expect-error a Date is not a JSON value
const fromDate: JsonValue = new Date(0);
// @ts-expect-error a Map is not a JSON value
const fromMap: JsonValue = new Map<string, number>();
use(fromDate, fromMap);

// A value that is not JSON at some depth is not assignable.
// @ts-expect-error a property holding undefined is not JSON
const nestedUndefined: JsonValue = { a: undefined };
// @ts-expect-error an element holding undefined is not JSON
const listedUndefined: JsonValue = [undefined];
// @ts-expect-error a property holding a function is not JSON
const nestedFunction: JsonValue = { a: () => 1 };
// @ts-expect-error a property holding a Date is not JSON
const nestedDate: JsonValue = { when: new Date(0) };
use(nestedUndefined, listedUndefined, nestedFunction, nestedDate);
