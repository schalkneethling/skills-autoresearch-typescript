/** Where the shop's API lives. */
export const API_BASE = "https://shop.example.com/api";

/**
 * Anything that makes a request the way the global `fetch` does and resolves to a standard
 * `Response`. The app passes `fetch`; tests pass a fake that returns `new Response(...)`.
 */
export type FetchLike = (url: string, init?: any) => Promise<any>;

/** Loads JSON from the API, throwing when the server answers with an error. */
export async function getJson(fetchFn: FetchLike, path: string): Promise<any> {
  const response = await fetchFn(API_BASE + path, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`GET ${path} failed with ${response.status}`);
  return response.json();
}
