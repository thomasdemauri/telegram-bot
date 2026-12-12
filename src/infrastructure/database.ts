import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { DatabaseEnvironment } from "../config/database-env.ts";
import * as schema from "./schema/schema.ts";

// `prepare: false` is required by Supabase's transaction pooler (port 6543).
const client = postgres(DatabaseEnvironment.DATABASE_URL, { prepare: false });

export const db = drizzle(client, { schema });

export type Database = typeof db;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Anything that can run queries: the root connection or an open transaction. */
export type DbExecutor = Database | Transaction;
