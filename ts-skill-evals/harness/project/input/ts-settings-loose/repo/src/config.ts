import { envFlag, readEnv } from "./env.ts";

/** Process-wide configuration, read once from the environment. */
export const config: Record<string, any> = {
  port: envFlag("PORT", 8080),
  debug: envFlag("DEBUG", false),
  publicUrl: readEnv("PUBLIC_URL") ?? "http://localhost:8080",
};

export function getConfig(key: string): any {
  return config[key];
}
