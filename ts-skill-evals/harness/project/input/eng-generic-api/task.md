`groupBy` in `src/group.ts` groups items by the value of one of their properties. Its types are loose: it takes `any[]` and a `string` key and returns `Record<string, any[]>`. Callers can pass a key the items do not have or a property that cannot name a group, and the result tells them nothing about its items.

Give `groupBy` a precise public signature. The runtime behaviour stays the same; it is listed below because the tests check it.

## Types

- `items` accepts an array or a `readonly` array of any item type. The item type is inferred from the argument, so callers never write type arguments: `groupBy(orders, "status")` must compile as written.
- `key` must be the name of a property of the item whose type is assignable to `string | number`. A property typed `string`, `number`, `string | number`, or a union of string literals such as `"open" | "closed"` qualifies. Passing the name of a property of any other type (for example `boolean`, an array, a `Date`, or `string | null`), or a name the item type does not have, must be a compile error.
- The return type is `Record<string, T[]>`, where `T` is the item type. The keys are typed `string`, and each group is a plain mutable `T[]`. For `orders` of type `readonly Order[]`, `groupBy(orders, "status")` has exactly the type `Record<string, Order[]>`.

## Runtime behaviour

- The result has one entry per distinct group name. The group name is the property value converted with `String(...)`, so the number `1` and the string `"1"` go in the same group.
- Within a group, items keep the order they have in `items`. The order of the keys in the result is not specified.
- The groups hold the items themselves, not copies. `items` is not modified.
- An empty `items` gives `{}`.

## Scope

`groupBy` must stay exported from `src/index.ts`. Change only files under `src/` and `test/`, and add no dependencies. Update or add tests in `test/` as you see fit; the project must type-check with `npx tsc -p tsconfig.json` and pass `npm test`.
