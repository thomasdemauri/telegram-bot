import type { Catalog } from "../domain/catalog.ts";
import {
    ensureSubmittedBy,
    ensureSufficientStock,
    ensureValidItems,
    ensureValidStages,
    type LaunchSubmission,
    parseLaunchSubmission,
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
 * Validates and stores a launch sent by the Mini App.
 * Everything runs in one transaction: either all items are saved or none.
 * Throws LaunchError when a business rule fails.
 */
export function registerLaunch(rawData: string, telegramUserId: number): Promise<LaunchReceipt> {
    const submission = parseLaunchSubmission(rawData);
    ensureSubmittedBy(submission, telegramUserId);

    return db.transaction(async (tx) => {
        const catalog = await loadCatalog(tx);

        ensureValidStages(submission, catalog);
        ensureValidItems(submission, catalog);
        await ensureStockAvailable(submission, catalog, tx);

        const launchId = await insertLaunch(submission, telegramUserId, tx);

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
