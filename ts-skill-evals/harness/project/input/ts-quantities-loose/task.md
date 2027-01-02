Twice this year a delivery was priced wrong because a number meant something other than what the code took it for. Once a weight in grams went into code that expected kilograms, so a parcel came out a thousand times too heavy; once a weight and a distance were passed in each other's place. Please add a small set of weight and distance helpers and move delivery pricing onto them.

## Weights and distances: `src/units.ts`

Add these functions next to the conversions already in the file:

- `grams(n)`, `kilograms(n)` and `pounds(n)` each return a weight of `n` of that unit. A pound is 453.59237 grams.
- `metres(n)`, `kilometres(n)` and `miles(n)` each return a distance of `n` of that unit. A mile is 1,609.344 metres.
- `inGrams(weight)` and `inKilograms(weight)` return the weight as a number of that unit.
- `inMetres(distance)` and `inKilometres(distance)` return the distance as a number of that unit.
- `addWeights(a, b)` returns the weight of `a` and `b` together, whatever units each was made in.
- `scaleWeight(weight, factor)` returns the weight multiplied by `factor`, such as the weight of three of an item.

Every function that takes `n` or `factor` throws a `RangeError` when it is negative, `NaN`, `Infinity` or `-Infinity`. Zero is allowed.

New code works with weights and distances only through these functions: a number becomes a weight or a distance only by naming its unit, and becomes a number again only by naming the unit it is wanted in. The two mistakes above must never happen again: passing a weight where a distance is expected or the other way round, and passing a bare number where a weight or a distance is expected. Leave the existing helpers (`gramsToKg`, `metresToKm`, `poundsToGrams`) as they are; `src/format.ts` still uses them.

## Pricing

- `itemWeight(sku)` in `src/catalog.ts` returns the weight of the item with that SKU, or `undefined` when we do not sell it.
- `deliveryFee(vehicle, weight, distance)` in `src/vehicles.ts` returns the fee in cents, as a number, for sending a load of `weight` over `distance` with the vehicle named `vehicle` in `VEHICLES`: its `baseFee`, plus `perKm` for each started kilometre and `perKg` for each started kilogram. So 2.001 kg over 3.001 km by bike costs 400 + 4 × 90 + 3 × 20 = 820. It returns `null` when the load is heavier than the vehicle's `maxKg`, and throws a `TypeError` when `VEHICLES` has no vehicle with that name.
- Change `quoteDelivery` in `src/quote.ts` to work out the order's weight with `itemWeight` and the other new functions, and its fee with `deliveryFee`. It returns exactly what it returns today for every order, and still throws for an item we do not sell.

## Scope

Export the new functions from `src/index.ts`, next to what it already exports. Add tests for them under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
