import { loadPluginIndex } from "./plugins.ts";
import type { Transport } from "./transport.ts";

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
