import { asc } from "drizzle-orm";
import type { Color } from "../../domain/catalog.ts";
import { db, type DbExecutor } from "../database.ts";
import { colors } from "../schema/schema.ts";

export function findAllColors(executor: DbExecutor = db): Promise<Color[]> {
    return executor.select().from(colors).orderBy(asc(colors.name));
}
