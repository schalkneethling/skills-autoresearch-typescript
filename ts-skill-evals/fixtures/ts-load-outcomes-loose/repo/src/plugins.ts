import type { Transport } from "./transport.ts";
import { PLUGIN_INDEX_URL } from "./urls.ts";

/**
 * Loads the plugin index. Resolves with `{ ok: true, data }`, where `data` is the parsed index,
 * or with `{ ok: false, error }`, where `error` is `"offline"`, `"http"` (with the `status`) or
 * `"parse"`.
 */
export async function loadPluginIndex(transport: Transport): Promise<any> {
  let res;
  try {
    res = await transport(PLUGIN_INDEX_URL);
  } catch {
    return { ok: false, error: "offline" };
  }
  if (res.status !== 200) return { ok: false, error: "http", status: res.status };
  try {
    return { ok: true, data: JSON.parse(res.body) };
  } catch {
    return { ok: false, error: "parse" };
  }
}
