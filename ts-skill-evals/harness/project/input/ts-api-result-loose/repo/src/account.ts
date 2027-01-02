import { getJson, type FetchLike } from "./api.ts";

/** Loads the signed-in customer's account. */
export async function loadAccount(fetchFn: FetchLike): Promise<any> {
  return getJson(fetchFn, "/me");
}

/** The greeting at the top of every page. */
export function accountGreeting(account: any): string {
  return "Hello, " + (account?.firstName || "there");
}
