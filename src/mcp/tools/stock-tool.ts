import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { type Catalog, findColor, type Stage } from "../../domain/catalog.ts";
import type { StockBalance } from "../../domain/stock.ts";
import { getStockOverview, type StockOverview } from "../../services/stock-service.ts";
import { jsonResult } from "../tool-result.ts";

const inputSchema = z.object({
    stageId: z.number().int().positive().optional()
        .describe("Only this stage. Omit to get every stage."),
});

export function registerStockTool(server: McpServer): void {
    server.registerTool(
        "get_stock",
        {
            title: "Estoque por etapa",
            description: "Current piece balance per stage and color. " +
                "Pieces in non-final stages are pending work; totalPending sums only those.",
            inputSchema,
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ stageId }) => jsonResult(toStockView(await getStockOverview(), stageId)),
    );
}

function toStockView({ catalog, balances }: StockOverview, stageId?: number) {
    const stages = catalog.stages
        .filter((stage) => stageId === undefined || stage.id === stageId)
        .map((stage) => toStageStock(stage, balances, catalog));

    const totalPending = stages
        .filter((stage) => !stage.isFinal)
        .reduce((sum, stage) => sum + stage.total, 0);

    return { stages, totalPending };
}

function toStageStock(stage: Stage, balances: StockBalance[], catalog: Catalog) {
    const colors = balances
        .filter((balance) => balance.stageId === stage.id)
        .map((balance) => ({
            colorId: balance.colorId,
            colorName: findColor(catalog, balance.colorId)?.name ?? `Cor #${balance.colorId}`,
            quantity: balance.quantity,
        }));

    return {
        stageId: stage.id,
        stageName: stage.name,
        isFinal: stage.isFinal,
        total: colors.reduce((sum, color) => sum + color.quantity, 0),
        colors,
    };
}
