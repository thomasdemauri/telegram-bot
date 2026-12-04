export interface Env {
    TELEGRAM_API_TOKEN: string;
    WHITELIST: number[];
    DATABASE_URL: string;
    WEBAPP_URL: string;
}

function requireEnv(name: string): string {
    const value = Deno.env.get(name);

    if (!value) {
        throw new Error(`${name} missing in .env`);
    }

    return value;
}

function parseWhitelist(raw: string | undefined): number[] {
    // `||` (not `??`) so an empty `WHITELIST=` also falls back to "[]".
    return JSON.parse(raw || "[]");
}

export const Environment: Env = {
    TELEGRAM_API_TOKEN: requireEnv("TELEGRAM_API_TOKEN"),
    WHITELIST: parseWhitelist(Deno.env.get("WHITELIST")),
    DATABASE_URL: requireEnv("DATABASE_URL"),
    WEBAPP_URL: requireEnv("WEBAPP_URL"),
};
