`parsePrice` in `packages/core` returns `NaN` for text that is not a price, and a `NaN` is easy to miss.

Change `parsePrice` to return `undefined` for text that is not a price. Prices it can read today must give the same result as before.

Add no dependencies.
