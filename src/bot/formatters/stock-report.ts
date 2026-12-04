import { type Catalog, findColor, type Stage } from "../../domain/catalog.ts";
import type { StockBalance } from "../../domain/stock.ts";
import type { StockOverview } from "../../services/stock-service.ts";
import { formatNumber } from "./number.ts";

/**
 * Example:
 *   📍 Corte: 400 pendentes
 *     • Amarelo: 250
 *     • Vermelho: 150
 *
 *   🧮 Total pendente: 400
 */
export function formatStockReport({ catalog, balances }: StockOverview): string {
    const workStages = catalog.stages.filter((stage) => !stage.isFinal);
    const sections = workStages
        .map((stage) => formatStageSection(stage, balancesOf(stage, balances), catalog))
        .filter((section): section is string => section !== null);

    if (sections.length === 0) {
        return "Nenhuma peça pendente. ✅";
    }

    const totalPending = sumQuantities(workStages.flatMap((stage) => balancesOf(stage, balances)));

    return [
        "📦 Estoque pendente",
        ...sections,
        `🧮 Total pendente: ${formatNumber(totalPending)}`,
    ].join("\n\n");
}

function sumQuantities(balances: StockBalance[]): number {
    return balances.reduce((sum, balance) => sum + balance.quantity, 0);
}

function balancesOf(stage: Stage, balances: StockBalance[]): StockBalance[] {
    return balances.filter((balance) => balance.stageId === stage.id);
}

function formatStageSection(stage: Stage, balances: StockBalance[], catalog: Catalog): string | null {
    if (balances.length === 0) {
        return null;
    }

    const lines = balances
        .map((balance) => ({ name: colorName(catalog, balance.colorId), quantity: balance.quantity }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
        .map(({ name, quantity }) => `  • ${name}: ${formatNumber(quantity)}`);

    return [`📍 ${stage.name}: ${formatNumber(sumQuantities(balances))} pendentes`, ...lines].join("\n");
}

function colorName(catalog: Catalog, colorId: number): string {
    return findColor(catalog, colorId)?.name ?? `Cor #${colorId}`;
}
