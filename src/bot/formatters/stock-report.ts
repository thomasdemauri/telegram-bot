import { type Catalog, findColor, type Stage } from "../../domain/catalog.ts";
import type { StockBalance } from "../../domain/stock.ts";
import type { StockOverview } from "../../services/stock-service.ts";

/**
 * Example:
 *   📍 Corte: 400 pendentes
 *     • Amarelo: 250
 *     • Vermelho: 150
 */
export function formatStockReport({ catalog, balances }: StockOverview): string {
    const sections = catalog.stages
        .filter((stage) => !stage.isFinal)
        .map((stage) => formatStageSection(stage, balancesOf(stage, balances), catalog))
        .filter((section): section is string => section !== null);

    if (sections.length === 0) {
        return "Nenhuma peça pendente. ✅";
    }

    return ["📦 Estoque pendente", ...sections].join("\n\n");
}

function balancesOf(stage: Stage, balances: StockBalance[]): StockBalance[] {
    return balances.filter((balance) => balance.stageId === stage.id);
}

function formatStageSection(stage: Stage, balances: StockBalance[], catalog: Catalog): string | null {
    if (balances.length === 0) {
        return null;
    }

    const total = balances.reduce((sum, balance) => sum + balance.quantity, 0);
    const lines = balances
        .map((balance) => ({ name: colorName(catalog, balance.colorId), quantity: balance.quantity }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
        .map(({ name, quantity }) => `  • ${name}: ${quantity}`);

    return [`📍 ${stage.name}: ${total} pendentes`, ...lines].join("\n");
}

function colorName(catalog: Catalog, colorId: number): string {
    return findColor(catalog, colorId)?.name ?? `Cor #${colorId}`;
}
