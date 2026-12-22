// What callers can and cannot do with plan ids. Any design that only admits checked plan ids passes,
// whether PlanId is a union of the catalog's ids or a branded string.
//
// The rest of this codebase is loosely typed (account ids are plain strings, regions are a hand-written
// union, rows carry an index signature of any). Nothing here asks for any of that to change.
import { catalog } from "../generated/catalog.ts";
import { accountFromRow, changePlan, parsePlanId, planIds, type Account, type PlanId } from "../src/index.ts";

type IsAny<T> = 0 extends 1 & T ? true : false;
function expectTrue<T extends true>(): void {}
function expectFalse<T extends false>(): void {}
function use(...values: unknown[]): void {
  void values;
}

type CatalogId = (typeof catalog)[number]["id"];

// PlanId is a real type that not every string satisfies.
expectFalse<IsAny<PlanId>>();
expectFalse<IsAny<ReturnType<typeof parsePlanId>>>();
expectFalse<IsAny<ReturnType<typeof planIds>[number]>>();
expectFalse<IsAny<Account["plan"]>>();
expectFalse<IsAny<Parameters<typeof changePlan>[1]>>();
expectFalse<string extends PlanId ? true : false>();

// If plain ids are accepted as PlanId at all, every id in the catalog is, so the type follows the catalog.
type FollowsCatalog = [CatalogId] extends [PlanId] ? true : [Extract<CatalogId, PlanId>] extends [never] ? true : false;
expectTrue<FollowsCatalog>();

// A checked plan id is still text, and is what accounts and plan changes take.
declare const text: string;
declare const account: Account;
const checked: PlanId = parsePlanId(text);
const asText: string = checked;
const onAccount: PlanId = account.plan;
use(asText, onAccount, changePlan(account, checked, 3), changePlan(account, account.plan, 3));
const listed: readonly PlanId[] = planIds();
for (const id of planIds()) use(changePlan(account, id, 1));
use(listed, accountFromRow({ id: "acc-1", name: "n", region: "eu", plan: text, seats: 1 }));

// Text that has not been checked cannot stand in for a plan id.
// @ts-expect-error raw text is not a plan id
const unchecked: PlanId = text;
// @ts-expect-error a plan that is not in the catalog
const misspelt: PlanId = "buisness";
// @ts-expect-error changePlan takes a checked plan id, not raw text
use(changePlan(account, text, 3));
// @ts-expect-error changePlan rejects a plan that is not in the catalog
use(changePlan(account, "buisness", 3));
// @ts-expect-error an account's plan is a checked plan id, not raw text
const moved: Account = { ...account, plan: text };
use(unchecked, misspelt, moved);
