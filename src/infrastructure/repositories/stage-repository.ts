import { asc } from "drizzle-orm";
import type { Stage } from "../../domain/catalog.ts";
import { db, type DbExecutor } from "../database.ts";
import { stages } from "../schema/schema.ts";

export function findAllStages(executor: DbExecutor = db): Promise<Stage[]> {
    return executor.select().from(stages).orderBy(asc(stages.position));
}
