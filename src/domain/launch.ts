import { type Catalog, findColor, findStage } from "./catalog.ts";
import { LaunchError } from "./errors.ts";
import { availableQuantity, type StockBalance } from "./stock.ts";

/** Per color: good pieces that move on, and defective pieces that are discarded at the origin. */
export interface LaunchItem {
    colorId: number;
    quantity: number;
    defective: number;
}

/** Pieces taken out of the origin stage: good + defective. */
export function piecesTaken(item: LaunchItem): number {
    return item.quantity + item.defective;
}

/** Pieces moved between two stages. `fromStageId = null` means a new entry (cutting). */
export interface LaunchSubmission {
    fromStageId: number | null;
    toStageId: number;
    items: LaunchItem[];
}

const MAX_ITEMS_PER_LAUNCH = 100;

export function ensureValidStages(submission: LaunchSubmission, catalog: Catalog): void {
    const toStage = findStage(catalog, submission.toStageId);

    if (!toStage) {
        throw new LaunchError("Etapa de destino não encontrada.");
    }

    if (submission.fromStageId === null) {
        return;
    }

    const fromStage = findStage(catalog, submission.fromStageId);

    if (!fromStage) {
        throw new LaunchError("Etapa de origem não encontrada.");
    }

    if (fromStage.id === toStage.id) {
        throw new LaunchError("A etapa de origem e a de destino precisam ser diferentes.");
    }

    if (fromStage.isFinal) {
        throw new LaunchError(`Peças em "${fromStage.name}" já estão prontas e não podem ser movidas.`);
    }
}

export function ensureValidItems(submission: LaunchSubmission, catalog: Catalog): void {
    const { items } = submission;

    if (items.length === 0) {
        throw new LaunchError("Informe a quantidade de pelo menos uma cor.");
    }

    if (items.length > MAX_ITEMS_PER_LAUNCH) {
        throw new LaunchError("Lançamento com itens demais.");
    }

    const colorIds = items.map((item) => item.colorId);

    if (new Set(colorIds).size !== colorIds.length) {
        throw new LaunchError("A mesma cor apareceu mais de uma vez.");
    }

    for (const item of items) {
        if (!findColor(catalog, item.colorId)) {
            throw new LaunchError("Cor não encontrada.");
        }

        if (piecesTaken(item) === 0) {
            throw new LaunchError("Cada cor precisa ter pelo menos uma peça.");
        }
    }

    ensureDefectsOnlyWhenLeavingStage(submission);
}

/** A new entry (cutting) has no origin stage, so there is nothing to discard. */
function ensureDefectsOnlyWhenLeavingStage(submission: LaunchSubmission): void {
    const hasDefects = submission.items.some((item) => item.defective > 0);

    if (submission.fromStageId === null && hasDefects) {
        throw new LaunchError("Defeitos só podem ser informados ao retirar peças de uma etapa.");
    }
}

export function ensureSufficientStock(
    submission: LaunchSubmission,
    catalog: Catalog,
    balances: StockBalance[],
): void {
    const { fromStageId } = submission;

    if (fromStageId === null) {
        return; // New entries don't consume stock.
    }

    for (const item of submission.items) {
        const available = availableQuantity(balances, fromStageId, item.colorId);
        const taken = piecesTaken(item);

        if (taken > available) {
            const color = findColor(catalog, item.colorId)!;
            throw new LaunchError(
                `Saldo insuficiente de ${color.name}: retirou ${taken} (com defeitos), disponível ${available}.`,
            );
        }
    }
}
