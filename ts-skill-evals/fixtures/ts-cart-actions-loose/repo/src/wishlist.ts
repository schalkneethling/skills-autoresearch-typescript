/** A wishlist with nothing saved. */
export function emptyWishlist(): any {
  return { skus: [] };
}

/**
 * Applies one action to a wishlist and returns the new wishlist. The given wishlist is not changed.
 *
 * - `{ type: "save", sku }` saves a product, once.
 * - `{ type: "unsave", sku }` removes a saved product.
 * - `{ type: "clear" }` removes every saved product.
 */
export function applyWishlistAction(wishlist: any, action: any): any {
  switch (action.type) {
    case "save":
      if (wishlist.skus.includes(action.sku)) return wishlist;
      return { ...wishlist, skus: [...wishlist.skus, action.sku] };
    case "unsave":
      return { ...wishlist, skus: wishlist.skus.filter((sku: string) => sku !== action.sku) };
    case "clear":
      return emptyWishlist();
    default:
      return wishlist;
  }
}

/** Saves every product in the list, in order, as the product page's "save all" button does. */
export function saveAll(wishlist: any, skus: string[]): any {
  return skus.reduce((current, sku) => applyWishlistAction(current, { type: "save", sku }), wishlist);
}
