import type { Catalog } from "../domain/catalog.ts";
import { db, type DbExecutor } from "../infrastructure/database.ts";
import { findAllColors } from "../infrastructure/repositories/color-repository.ts";
import { findAllStages } from "../infrastructure/repositories/stage-repository.ts";

export async function loadCatalog(executor: DbExecutor = db): Promise<Catalog> {
    const [stages, colors] = await Promise.all([
        findAllStages(executor),
        findAllColors(executor),
    ]);

    return { stages, colors };
}
