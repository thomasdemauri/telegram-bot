import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { FACTORY_TIME_ZONE, METRICS_GROUPINGS, MetricsError, today } from "../../domain/metrics.ts";
import { getProductionMetrics, type MetricsReport } from "../../services/metrics-service.ts";
import { errorResult, jsonResult } from "../tool-result.ts";
import { colorIdSchema, daySchema, SHARE_OF_CUT_HELP } from "./metrics-input.ts";
import { toBucketView } from "./metrics-view.ts";

const inputSchema = z.object({
    from: daySchema.describe("First day, inclusive (YYYY-MM-DD)."),
    to: daySchema.optional().describe("Last day, inclusive (YYYY-MM-DD). Defaults to today."),
    groupBy: z.enum(METRICS_GROUPINGS).default("total")
        .describe("total = one figure for the whole range; month/week/day = one row per period, plus the total."),
    colorId: colorIdSchema,
});

export function registerMetricsTool(server: McpServer): void {
    server.registerTool(
        "get_production_metrics",
        {
            title: "Métricas de produção",
            description: "Production over any date range, optionally split by month, week or day: pieces cut, " +
                "pieces finished, defective pieces, and per stage the pieces received, delivered and discarded. " +
                SHARE_OF_CUT_HELP + " Flow only: for what is waiting in each stage now, use get_stock. " +
                "To compare two periods side by side, use compare_periods.",
            inputSchema,
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ from, to, groupBy, colorId }) => {
            try {
                const report = await getProductionMetrics({ range: { from, to: to ?? today() }, grouping: groupBy, colorId });
                return jsonResult(toReportView(report));
            } catch (error) {
                if (error instanceof MetricsError) {
                    return errorResult(error.message);
                }
                throw error;
            }
        },
    );
}

function toReportView({ catalog, filter, buckets, total }: MetricsReport) {
    return {
        timeZone: FACTORY_TIME_ZONE,
        today: today(),
        from: filter.range.from,
        to: filter.range.to,
        groupBy: filter.grouping,
        color: filter.colorId === undefined ? "all" : catalog.colors.find((color) => color.id === filter.colorId)?.name,
        total: toBucketView(total, catalog),
        periods: filter.grouping === "total" ? undefined : buckets.map((bucket) => toBucketView(bucket, catalog)),
    };
}
