import { eq } from "drizzle-orm";
import { db, type DbExecutor } from "../database.ts";
import { mcpUsers } from "../schema/schema.ts";

export interface McpUser {
    authUserId: string;
    name: string;
}

export async function findMcpUser(authUserId: string, executor: DbExecutor = db): Promise<McpUser | undefined> {
    const [user] = await executor
        .select({ authUserId: mcpUsers.authUserId, name: mcpUsers.name })
        .from(mcpUsers)
        .where(eq(mcpUsers.authUserId, authUserId));

    return user;
}
