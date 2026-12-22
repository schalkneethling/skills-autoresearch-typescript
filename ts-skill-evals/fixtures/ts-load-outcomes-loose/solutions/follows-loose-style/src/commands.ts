import { loadPluginIndex } from "./plugins.ts";
import type { Transport } from "./transport.ts";
import { loadManifest, updateNotice } from "./updates.ts";
import { VERSION } from "./version.ts";

/** What a command hands back to the shell: the text to print and the exit code. */
export interface CommandResult {
  exitCode: number;
  output: string;
}

/** `dotsync plugins`: lists the plugins in the index, one name per line. */
export async function pluginsCommand(transport: Transport): Promise<CommandResult> {
  const result = await loadPluginIndex(transport);
  if (!result.ok) {
    if (result.error === "offline") return { exitCode: 1, output: "Could not reach the plugin index." };
    if (result.error === "http") {
      return { exitCode: 1, output: "The plugin index answered with status " + result.status + "." };
    }
    return { exitCode: 1, output: "The plugin index is not valid JSON." };
  }
  const names = result.data.plugins.map((plugin: any) => plugin.name);
  return { exitCode: 0, output: names.join("\n") };
}

/** `dotsync check-update`: says whether a newer release is out. */
export async function checkUpdateCommand(transport: Transport, currentVersion = VERSION): Promise<CommandResult> {
  const result = await loadManifest(transport);
  if (!result.ok) {
    if (result.error === "offline") return { exitCode: 1, output: "Could not reach the release server." };
    return { exitCode: 1, output: updateNotice(result, currentVersion)! };
  }
  const notice = updateNotice(result, currentVersion);
  return { exitCode: 0, output: notice || "dotsync " + currentVersion + " is up to date." };
}
