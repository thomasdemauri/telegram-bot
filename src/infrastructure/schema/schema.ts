import { sql } from "drizzle-orm";

// Every table has RLS enabled and no policies: Supabase's public Data API (anon/authenticated keys)
// can't read or write them. The MCP server connects as the table owner, which bypasses RLS.
import { boolean, check, index, integer, pgTable, serial, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

/** Production stages in order, e.g. Corte → Costura 1 → Pronto. */
export const stages = pgTable("stages", {
    id: serial("id").primaryKey(),
    name: text("name").notNull().unique(),
    position: integer("position").notNull().unique(),
    /** Final stage (finished goods): nothing leaves it and it is not "pending". */
    isFinal: boolean("is_final").notNull().default(false),
}).enableRLS();

export const colors = pgTable("colors", {
    id: serial("id").primaryKey(),
    name: text("name").notNull().unique(),
}).enableRLS();

/**
 * One submission that moves several colors from one stage to another.
 * `fromStageId = null` means a new entry (pieces just cut).
 */
export const launches = pgTable("launches", {
    id: serial("id").primaryKey(),
    fromStageId: integer("from_stage_id").references(() => stages.id),
    toStageId: integer("to_stage_id").notNull().references(() => stages.id),
    /** Who registered it: the Supabase Auth user signed in to the MCP server. */
    authUserId: uuid("auth_user_id").notNull().references(() => mcpUsers.authUserId),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    check("launches_different_stages", sql`${table.fromStageId} IS DISTINCT FROM ${table.toStageId}`),
    index("launches_created_at_idx").on(table.createdAt),
]).enableRLS();

/**
 * One line of a launch, per color.
 * `quantity` good pieces arrive at the destination; `defective` pieces leave the origin but go nowhere.
 */
export const movements = pgTable("movements", {
    id: serial("id").primaryKey(),
    launchId: integer("launch_id").notNull().references(() => launches.id, { onDelete: "cascade" }),
    colorId: integer("color_id").notNull().references(() => colors.id),
    quantity: integer("quantity").notNull(),
    defective: integer("defective").notNull().default(0),
}, (table) => [
    check("movements_quantity_not_negative", sql`${table.quantity} >= 0`),
    check("movements_defective_not_negative", sql`${table.defective} >= 0`),
    check("movements_has_pieces", sql`${table.quantity} + ${table.defective} > 0`),
    // Also serves lookups by launch_id (leftmost column).
    unique("movements_launch_color_unique").on(table.launchId, table.colorId),
]).enableRLS();

/** Whitelist of Supabase Auth users (auth.users.id) allowed to use the MCP server. */
export const mcpUsers = pgTable("mcp_users", {
    authUserId: uuid("auth_user_id").primaryKey(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}).enableRLS();
