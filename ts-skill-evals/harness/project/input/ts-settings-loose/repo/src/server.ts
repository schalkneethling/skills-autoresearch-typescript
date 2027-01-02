import { getConfig } from "./config.ts";

/** The address the host process listens on. */
export function listenAddress(): string {
  const port = getConfig("port") as number;
  const debug = getConfig("debug") as boolean;
  return (debug ? "127.0.0.1" : "0.0.0.0") + ":" + port;
}
