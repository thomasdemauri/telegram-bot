export const METRICS_PERIODS = ["7d", "15d", "30d"] as const;

export type MetricsPeriod = typeof METRICS_PERIODS[number];

const PERIOD_DAYS: Record<MetricsPeriod, number> = {
    "7d": 7,
    "15d": 15,
    "30d": 30,
};

export function isMetricsPeriod(value: string): value is MetricsPeriod {
    return (METRICS_PERIODS as readonly string[]).includes(value);
}

export function periodDays(period: MetricsPeriod): number {
    return PERIOD_DAYS[period];
}

/** Start of the period, counting back from `now`. */
export function periodStart(period: MetricsPeriod, now: Date = new Date()): Date {
    const start = new Date(now);
    start.setDate(start.getDate() - periodDays(period));
    return start;
}

/**
 * Pieces that entered and left a stage during the period (flow only, never pending balance).
 * `delivered` counts only good pieces; `defective` are the ones discarded when leaving the stage.
 */
export interface StageFlow {
    stageId: number;
    received: number;
    delivered: number;
    defective: number;
}

/** New pieces cut (launches with no origin stage) during the period. */
export interface CutTotals {
    pieces: number;
    launches: number;
}

export interface ProductionMetrics {
    period: MetricsPeriod;
    since: Date;
    until: Date;
    cuts: CutTotals;
    flows: StageFlow[];
}

export function findFlow(flows: StageFlow[], stageId: number): StageFlow {
    return flows.find((flow) => flow.stageId === stageId) ?? { stageId, received: 0, delivered: 0, defective: 0 };
}

/** Share of the pieces taken out of a stage that were defective, from 0 to 1. */
export function defectRate(flow: StageFlow): number {
    const taken = flow.delivered + flow.defective;
    return taken === 0 ? 0 : flow.defective / taken;
}
