import { optionalEnv, requireEnv } from "./env-reader.ts";

function requireUrl(name: string): URL {
    const raw = requireEnv(name);

    try {
        return new URL(raw);
    } catch {
        throw new Error(`${name} must be a full URL, e.g. https://example.com`);
    }
}

/** Variables used only by the MCP server. */
export const McpEnvironment = {
    /** Public origin where this server is reachable, e.g. https://factory-mcp.<env>.azurecontainerapps.io. Must equal Supabase's Site URL. */
    MCP_PUBLIC_URL: requireUrl("MCP_PUBLIC_URL"),
    /** https://<project-ref>.supabase.co */
    SUPABASE_URL: requireUrl("SUPABASE_URL"),
    /** Public key: it is sent to the browser by the login page. */
    SUPABASE_PUBLISHABLE_KEY: requireEnv("SUPABASE_PUBLISHABLE_KEY"),
    /** 0.0.0.0 inside the container; 127.0.0.1 for local runs. */
    MCP_HOSTNAME: optionalEnv("MCP_HOSTNAME", "127.0.0.1"),
    MCP_PORT: Number(optionalEnv("MCP_PORT", "8787")),
};
