import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { FACTORY_TIME_ZONE, MetricsError } from "../../domain/metrics.ts";
import { getProductionMetrics } from "../../services/metrics-service.ts";
import { errorResult, jsonResult } from "../tool-result.ts";
import { colorIdSchema, daySchema, SHARE_OF_CUT_HELP } from "./metrics-input.ts";
import { type BucketView, type StageView, toBucketView } from "./metrics-view.ts";

const periodSchema = z.object({
    from: daySchema.describe("First day, inclusive (YYYY-MM-DD)."),
    to: daySchema.describe("Last day, inclusive (YYYY-MM-DD)."),
});

const inputSchema = z.object({
    before: periodSchema.describe("Reference period, e.g. last month."),
    after: periodSchema.describe("Period compared against it, e.g. this month."),
    colorId: colorIdSchema,
});

type Period = z.infer<typeof periodSchema>;

export function registerCompareTool(server: McpServer): void {
    server.registerTool(
        "compare_periods",
        {
            title: "Comparar períodos",
            description: "Compares production between two date ranges (e.g. November vs December): each figure " +
                "for both periods with the absolute difference and the % change (null when the first is 0). " +
                "Rates and shares change in percentage points. " + SHARE_OF_CUT_HELP,
            inputSchema,
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async ({ before, after, colorId }) => {
            try {
                const [a, b] = await Promise.all([summarize(before, colorId), summarize(after, colorId)]);
                return jsonResult({ timeZone: FACTORY_TIME_ZONE, before: a, after: b, change: compare(a, b) });
            } catch (error) {
                if (error instanceof MetricsError) {
                    return errorResult(error.message);
                }
                throw error;
            }
        },
    );
}

async function summarize(range: Period, colorId: number | undefined): Promise<BucketView> {
    const report = await getProductionMetrics({ range, grouping: "total", colorId });
    return toBucketView(report.total, report.catalog);
}

function compare(a: BucketView, b: BucketView) {
    return {
        cutPieces: countChange(a.cutPieces, b.cutPieces),
        cutLaunches: countChange(a.cutLaunches, b.cutLaunches),
        finished: countChange(a.finished, b.finished),
        totalDefective: countChange(a.totalDefective, b.totalDefective),
        defectRate: rateChange(a.defectRate, b.defectRate),
        stages: a.stages.map((stageA) => compareStage(stageA, b.stages.find((s) => s.stageId === stageA.stageId)!)),
    };
}

function compareStage(a: StageView, b: StageView) {
    return {
        stageId: a.stageId,
        stageName: a.stageName,
        received: countChange(a.received, b.received),
        delivered: countChange(a.delivered, b.delivered),
        defective: countChange(a.defective, b.defective),
        defectRate: rateChange(a.defectRate, b.defectRate),
        shareOfCut: rateChange(a.shareOfCut, b.shareOfCut),
    };
}

function countChange(before: number, after: number) {
    return {
        before,
        after,
        difference: after - before,
        changePercent: before === 0 ? null : round(((after - before) / before) * 100),
    };
}

/** Rates go from 0 to 1; their change is shown in percentage points. */
function rateChange(before: number | null, after: number | null) {
    return {
        before,
        after,
        differencePoints: before === null || after === null ? null : round((after - before) * 100),
    };
}

function round(value: number): number {
    return Math.round(value * 10) / 10;
}
