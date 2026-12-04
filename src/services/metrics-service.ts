import type { Catalog } from "../domain/catalog.ts";
import { type MetricsPeriod, periodStart, type ProductionMetrics } from "../domain/metrics.ts";
import { findCutTotalsSince, findStageFlowsSince } from "../infrastructure/repositories/metrics-repository.ts";
import { loadCatalog } from "./catalog-service.ts";

export interface MetricsOverview {
    catalog: Catalog;
    metrics: ProductionMetrics;
}

export async function getProductionMetrics(period: MetricsPeriod): Promise<MetricsOverview> {
    const until = new Date();
    const since = periodStart(period, until);

    const [catalog, cuts, flows] = await Promise.all([
        loadCatalog(),
        findCutTotalsSince(since),
        findStageFlowsSince(since),
    ]);

    return {
        catalog,
        metrics: { period, since, until, cuts, flows },
    };
}
