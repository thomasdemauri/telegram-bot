import { requireEnv } from "./env-reader.ts";

/** Kept apart from the bot variables so the MCP server can run without a Telegram token. */
export const DatabaseEnvironment = {
    DATABASE_URL: requireEnv("DATABASE_URL"),
};
