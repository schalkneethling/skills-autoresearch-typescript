// What callers of the cart can and cannot write. Every action below is written inline, the way
// application code dispatches one, so whether it compiles depends only on applyCartAction.
import { applyCartAction, cartSummary, emptyCart, reorder } from "../src/index.ts";

const cart = emptyCart();

// Every action, with the data the task gives it, compiles.
const withMug = applyCartAction(cart, { type: "add", sku: "mug", quantity: 2 });
applyCartAction(withMug, { type: "remove", sku: "mug" });
applyCartAction(withMug, { type: "setQuantity", sku: "mug", quantity: 0 });
applyCartAction(withMug, { type: "applyCoupon", code: "WELCOME10" });
applyCartAction(withMug, { type: "removeCoupon" });
applyCartAction(withMug, { type: "clear" });

// An action must carry the data its type needs.
// @ts-expect-error add needs a quantity
applyCartAction(cart, { type: "add", sku: "mug" });
// @ts-expect-error add needs a sku
applyCartAction(cart, { type: "add", quantity: 1 });
// @ts-expect-error setQuantity needs a quantity
applyCartAction(cart, { type: "setQuantity", sku: "mug" });
// @ts-expect-error remove needs a sku
applyCartAction(cart, { type: "remove" });
// @ts-expect-error applyCoupon needs a code
applyCartAction(cart, { type: "applyCoupon" });
// @ts-expect-error applyCoupon takes a code, not a sku
applyCartAction(cart, { type: "applyCoupon", sku: "WELCOME10" });

// ...and that data must be of the right kind.
// @ts-expect-error a quantity is a number, not a string
applyCartAction(cart, { type: "add", sku: "mug", quantity: "2" });
// @ts-expect-error a quantity is a number, not a string
applyCartAction(cart, { type: "setQuantity", sku: "mug", quantity: "0" });

// An action type the cart does not have does not compile.
// @ts-expect-error there is no "empty" action
applyCartAction(cart, { type: "empty" });
// @ts-expect-error action types are case sensitive
applyCartAction(cart, { type: "Add", sku: "mug", quantity: 1 });
// @ts-expect-error every action has a type
applyCartAction(cart, { sku: "mug", quantity: 1 });

// The cart that comes back has lines of SKUs and quantities, and a coupon.
const quantity: number | undefined = withMug.lines[0]?.quantity;
// @ts-expect-error a quantity is a number, not a string
const quantityText: string | undefined = withMug.lines[0]?.quantity;
const sku: string | undefined = withMug.lines[0]?.sku;
// @ts-expect-error a sku is a string, not a number
const skuNumber: number | undefined = withMug.lines[0]?.sku;
const coupon: string | null = withMug.coupon;
// @ts-expect-error a coupon is a code or null, not a boolean
const couponFlag: boolean = withMug.coupon;

// The features take and return carts the same way.
const reordered = reorder("o-1001", withMug);
if (reordered !== null) applyCartAction(reordered, { type: "clear" });
const summary = cartSummary(withMug);
const totalCents: number = summary.totalCents;
const itemCount: number = summary.itemCount;
// @ts-expect-error a total is a number of cents, not a string
const totalText: string = summary.totalCents;

void [quantity, quantityText, sku, skuNumber, coupon, couponFlag, totalCents, itemCount, totalText];
