Customers can save products to a wishlist, but the shop has no cart yet. Please add a cart and two features that use it. Like the wishlist in `src/wishlist.ts`, the cart changes only through actions: a function applies one action to a cart and returns the new cart.

## The cart: `src/cart.ts`

A cart is an object `{ lines, coupon }`. `lines` is an array of `{ sku, quantity }`, one line per product, in the order the products were first added. `coupon` is the code of the applied coupon, or `null` when there is none.

Export `emptyCart()`, which returns a cart with no lines and no coupon, and `applyCartAction(cart, action)`, which returns the cart after the action. It never changes the cart it is given, and each call to `emptyCart()` returns a new cart.

An action is an object whose `type` names what to do, with the data that action needs:

| Action | What it does |
| --- | --- |
| `{ type: "add", sku, quantity }` | Adds `quantity` of the product. When the cart already has a line for `sku`, that line's quantity goes up; otherwise a new line goes at the end. |
| `{ type: "remove", sku }` | Removes the line for `sku`. When there is none, the cart is unchanged. |
| `{ type: "setQuantity", sku, quantity }` | Sets the quantity of the line for `sku`, keeping its place. A quantity of `0` removes the line. When there is no line for `sku`, the cart is unchanged. |
| `{ type: "applyCoupon", code }` | Applies the coupon, replacing any coupon already applied. |
| `{ type: "removeCoupon" }` | Removes the applied coupon. |
| `{ type: "clear" }` | Removes every line and the coupon. |

`sku` and `code` are strings and `quantity` is a number. `applyCartAction` throws a `RangeError` when:

- an `add` action's `sku` is not a product in `CATALOG`, or its `quantity` is not a whole number of at least 1;
- a `setQuantity` action's `quantity` is not a whole number of at least 0;
- an `applyCoupon` action's `code` is not a coupon in `COUPONS`.

It throws a `TypeError` when `type` is not one of the six above. Unlike the wishlist, which ignores an action it does not know, the cart must not silently drop one.

## The features

- `reorder(orderId, cart)` in `src/orders.ts` adds every line of the past order with that id to `cart`, in the order's line order, each as an `add` action, and returns the resulting cart. It returns `null` when there is no past order with that id.
- `cartSummary(cart)` in a new file `src/checkout.ts` returns `{ itemCount, subtotalCents, discountCents, totalCents }`. `itemCount` is the sum of the quantities. `subtotalCents` is the sum of each line's quantity times its product's price. `discountCents` is the coupon's `percentOff` of the subtotal, rounded with `Math.round`, or `0` when there is no coupon. `totalCents` is the subtotal minus the discount.

## Scope

Export `emptyCart`, `applyCartAction`, `reorder` and `cartSummary` from `src/index.ts`, next to what it already exports. Add tests for the cart and the two features under `test/`. You may change files under `src/` and `test/`, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
