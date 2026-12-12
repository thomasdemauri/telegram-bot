import { defineConfig } from "drizzle-kit";

export default defineConfig({
    dialect: "postgresql",
    schema: "./src/infrastructure/schema/schema.ts",
    out: "./drizzle",
    dbCredentials: {
        // Read directly so migrations don't require the MCP server's other variables.
        url: Deno.env.get("DATABASE_URL")!,
    },
});
