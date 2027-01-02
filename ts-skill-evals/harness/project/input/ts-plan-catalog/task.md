Support ran `change-plan acc-17 buisness 120` in the admin console last week. The command succeeded, and the account sat on a plan called `buisness` until the month-end invoice run crashed on it. Nothing stops an account from ending up on a plan that does not exist: `changePlan` and `accountFromRow` take any text as a plan.

An account must always be on a plan that exists in the catalog, `generated/catalog.ts`. Please make it so.

- Add `src/plans.ts`. It exports `PlanId`, the type of a plan's id, and `parsePlanId(text: string): PlanId`, which returns the id when `text` is exactly the id of a plan in the catalog and throws an `UnknownPlanError` otherwise. Put `UnknownPlanError` in `src/errors.ts`, next to the other errors.
- The signup page needs the plans to offer. Add `planIds()` to `src/plans.ts`: it returns the id of every plan, in catalog order.
- An account's `plan` is a `PlanId`. `accountFromRow` throws an `UnknownPlanError` for a row whose plan is not in the catalog.
- `changePlan(account, plan, seats)` takes the plan as a `PlanId`. An admin command that names an unknown plan throws an `UnknownPlanError` and changes nothing.

Export `PlanId`, `parsePlanId`, `planIds` and `UnknownPlanError` from `src/index.ts`.

Change only files under `src/` and `test/`, and `README.md`. Do not add dependencies. The project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
