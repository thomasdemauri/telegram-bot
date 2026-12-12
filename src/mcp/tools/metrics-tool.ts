import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { defectRate, findFlow, METRICS_PERIODS } from "../../domain/metrics.ts";
import { getProductionMetrics, type MetricsOverview } from "../../services/metrics-service.ts";
import { jsonResult } from "../tool-result.ts";

const inputSchema = z.object({
    period: z.enum(METRICS_PERIODS).describe("How far back to count, from now."),
});

export function registerMetricsTool(server: McpServer): void {
    server.registerTool(
        "get_production_metrics",
        {
            title: "Métricas de produção",
            description: "Production flow over a period: pieces cut (new entries) and, per stage, " +
                "pieces received, good pieces delivered, defective pieces discarded and defect rate (0 to 1). " +
                "Flow only: for what is waiting in each stage now, use get_stock.",
            inputSchema,
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ period }) => jsonResult(toMetricsView(await getProductionMetrics(period))),
    );
}

function toMetricsView({ catalog, metrics }: MetricsOverview) {
    const stages = catalog.stages.map((stage) => {
        const flow = findFlow(metrics.flows, stage.id);

        return {
            stageId: stage.id,
            stageName: stage.name,
            isFinal: stage.isFinal,
            received: flow.received,
            delivered: flow.delivered,
            defective: flow.defective,
            defectRate: defectRate(flow),
        };
    });

    return {
        period: metrics.period,
        since: metrics.since.toISOString(),
        until: metrics.until.toISOString(),
        cuts: metrics.cuts,
        finished: stages.filter((stage) => stage.isFinal).reduce((sum, stage) => sum + stage.received, 0),
        totalDefective: stages.reduce((sum, stage) => sum + stage.defective, 0),
        stages,
    };
}
