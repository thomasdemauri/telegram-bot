import type { Catalog } from "../../domain/catalog.ts";
import { defectRate, findFlow, type MetricsBucket, shareOfCut, type StageFlow } from "../../domain/metrics.ts";

export type StageView = ReturnType<typeof toStageViews>[number];
export type BucketView = ReturnType<typeof toBucketView>;

/** One bucket as the model reads it: totals first, then each stage. */
export function toBucketView(bucket: MetricsBucket, catalog: Catalog) {
    const stages = toStageViews(bucket, catalog);
    const totalDefective = sum(stages, (stage) => stage.defective);
    const totalTaken = sum(stages, (stage) => stage.delivered + stage.defective);

    return {
        from: bucket.range.from,
        to: bucket.range.to,
        cutPieces: bucket.cuts.pieces,
        cutLaunches: bucket.cuts.launches,
        finished: sum(stages.filter((stage) => stage.isFinal), (stage) => stage.received),
        totalDefective,
        defectRate: totalTaken === 0 ? 0 : totalDefective / totalTaken,
        stages,
    };
}

function toStageViews(bucket: MetricsBucket, catalog: Catalog) {
    return catalog.stages.map((stage) => {
        const flow: StageFlow = findFlow(bucket.flows, stage.id);

        return {
            stageId: stage.id,
            stageName: stage.name,
            isFinal: stage.isFinal,
            received: flow.received,
            delivered: flow.delivered,
            defective: flow.defective,
            defectRate: defectRate(flow),
            shareOfCut: shareOfCut(flow, stage.isFinal, bucket.cuts),
        };
    });
}

function sum<T>(items: T[], pick: (item: T) => number): number {
    return items.reduce((total, item) => total + pick(item), 0);
}
