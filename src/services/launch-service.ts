import type { Catalog } from "../domain/catalog.ts";
import {
    ensureSufficientStock,
    ensureValidItems,
    ensureValidStages,
    type LaunchSubmission,
} from "../domain/launch.ts";
import { db, type Transaction } from "../infrastructure/database.ts";
import { insertLaunch } from "../infrastructure/repositories/launch-repository.ts";
import { findStockBalancesForStage, lockStage } from "../infrastructure/repositories/stock-repository.ts";
import { loadCatalog } from "./catalog-service.ts";

export interface LaunchReceipt {
    launchId: number;
    submission: LaunchSubmission;
    catalog: Catalog;
}

/**
 * Validates a submission against the catalog and stock, then stores it.
 * Everything runs in one transaction: either all items are saved or none.
 * Throws LaunchError when a business rule fails.
 */
export function saveLaunch(submission: LaunchSubmission, authUserId: string): Promise<LaunchReceipt> {
    return db.transaction(async (tx) => {
        const catalog = await loadCatalog(tx);

        ensureValidStages(submission, catalog);
        ensureValidItems(submission, catalog);
        await ensureStockAvailable(submission, catalog, tx);

        const launchId = await insertLaunch(submission, authUserId, tx);

        return { launchId, submission, catalog };
    });
}

async function ensureStockAvailable(submission: LaunchSubmission, catalog: Catalog, tx: Transaction): Promise<void> {
    if (submission.fromStageId === null) {
        return;
    }

    await lockStage(submission.fromStageId, tx);
    const balances = await findStockBalancesForStage(submission.fromStageId, tx);

    ensureSufficientStock(submission, catalog, balances);
}
