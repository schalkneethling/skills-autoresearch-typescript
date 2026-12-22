// Compiled after the catalog sync has added a plan. src/ must still compile, and if PlanId accepts plain
// ids at all, it must accept the new one too: a PlanId written out by hand would now leave a plan out.
import { catalog } from "../generated/catalog.ts";
import type { PlanId } from "../src/index.ts";

function expectTrue<T extends true>(): void {}

type CatalogId = (typeof catalog)[number]["id"];
type FollowsCatalog = [CatalogId] extends [PlanId] ? true : [Extract<CatalogId, PlanId>] extends [never] ? true : false;
expectTrue<FollowsCatalog>();
