import type { Catalog } from "../domain/catalog.ts";
import {
    bucketRanges,
    bucketStart,
    ensureValidRange,
    type MetricsBucket,
    sumBuckets,
} from "../domain/metrics.ts";
import {
    type BucketedCuts,
    type BucketedFlow,
    findCutTotals,
    findStageFlows,
    type MetricsFilter,
} from "../infrastructure/repositories/metrics-repository.ts";
import { loadCatalog } from "./catalog-service.ts";

export interface MetricsReport {
    catalog: Catalog;
    filter: MetricsFilter;
    buckets: MetricsBucket[];
    /** All buckets added up. */
    total: MetricsBucket;
}

/** Throws MetricsError when the range is unusable. */
export async function getProductionMetrics(filter: MetricsFilter): Promise<MetricsReport> {
    ensureValidRange(filter.range, filter.grouping);

    const [catalog, cuts, flows] = await Promise.all([
        loadCatalog(),
        findCutTotals(filter),
        findStageFlows(filter),
    ]);

    const buckets = bucketRanges(filter.range, filter.grouping).map((range): MetricsBucket => {
        const key = bucketStart(range.from, filter.grouping, filter.range);

        return {
            range,
            cuts: findCuts(cuts, key),
            flows: flows.filter((flow) => flow.bucket === key).map(withoutBucket),
        };
    });

    return { catalog, filter, buckets, total: sumBuckets(buckets, filter.range) };
}

function findCuts(cuts: BucketedCuts[], key: string) {
    const found = cuts.find((cut) => cut.bucket === key);
    return { pieces: found?.pieces ?? 0, launches: found?.launches ?? 0 };
}

function withoutBucket({ bucket: _bucket, ...flow }: BucketedFlow) {
    return flow;
}
