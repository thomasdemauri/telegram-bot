/** Days, weeks and months are counted in the factory's local time. */
export const FACTORY_TIME_ZONE = "America/Sao_Paulo";

export const METRICS_GROUPINGS = ["total", "month", "week", "day"] as const;

export type MetricsGrouping = typeof METRICS_GROUPINGS[number];

/** Inclusive range of local calendar days, both as YYYY-MM-DD. */
export interface DateRange {
    from: string;
    to: string;
}

/** Day buckets beyond this would flood the model with rows. */
const MAX_BUCKETS = 400;

/**
 * Pieces that entered and left a stage during the bucket (flow only, never pending balance).
 * `delivered` counts only good pieces; `defective` are the ones discarded when leaving the stage.
 */
export interface StageFlow {
    stageId: number;
    received: number;
    delivered: number;
    defective: number;
}

/** New pieces cut (launches with no origin stage). */
export interface CutTotals {
    pieces: number;
    launches: number;
}

export interface MetricsBucket {
    /** First and last local day the bucket covers, clipped to the requested range. */
    range: DateRange;
    cuts: CutTotals;
    flows: StageFlow[];
}

// ---------- Calendar days (YYYY-MM-DD strings, computed in UTC so no DST surprises) ----------

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isCalendarDay(value: string): boolean {
    if (!DAY_PATTERN.test(value)) {
        return false;
    }

    const date = toDate(value);
    return !Number.isNaN(date.getTime()) && toDay(date) === value; // rejects 2026-02-30 too
}

/** Today's date in the factory's time zone. */
export function today(now: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: FACTORY_TIME_ZONE }).format(now);
}

function toDate(day: string): Date {
    return new Date(`${day}T00:00:00Z`);
}

function toDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function addDays(day: string, days: number): string {
    const date = toDate(day);
    date.setUTCDate(date.getUTCDate() + days);
    return toDay(date);
}

/** First day of the bucket that contains `day`; weeks start on Monday, like Postgres date_trunc. */
export function bucketStart(day: string, grouping: MetricsGrouping, range: DateRange): string {
    const date = toDate(day);

    switch (grouping) {
        case "total":
            return range.from;
        case "day":
            return day;
        case "week": {
            const daysSinceMonday = (date.getUTCDay() + 6) % 7;
            return addDays(day, -daysSinceMonday);
        }
        case "month":
            return `${day.slice(0, 7)}-01`;
    }
}

function nextBucketStart(start: string, grouping: MetricsGrouping): string {
    switch (grouping) {
        case "total":
            throw new Error("A total has a single bucket");
        case "day":
            return addDays(start, 1);
        case "week":
            return addDays(start, 7);
        case "month": {
            const date = toDate(start);
            date.setUTCMonth(date.getUTCMonth() + 1);
            return toDay(date);
        }
    }
}

/** Every bucket in the range, empty ones included, so gaps show up as zeros. */
export function bucketRanges(range: DateRange, grouping: MetricsGrouping): DateRange[] {
    if (grouping === "total") {
        return [range];
    }

    const ranges: DateRange[] = [];

    for (let start = bucketStart(range.from, grouping, range); start <= range.to;) {
        const next = nextBucketStart(start, grouping);
        ranges.push({ from: maxDay(start, range.from), to: minDay(addDays(next, -1), range.to) });
        start = next;
    }

    return ranges;
}

function maxDay(a: string, b: string): string {
    return a > b ? a : b;
}

function minDay(a: string, b: string): string {
    return a < b ? a : b;
}

/** Throws a message meant for the user when the range is unusable. */
export function ensureValidRange(range: DateRange, grouping: MetricsGrouping): void {
    if (!isCalendarDay(range.from) || !isCalendarDay(range.to)) {
        throw new MetricsError("Datas precisam estar no formato AAAA-MM-DD.");
    }

    if (range.from > range.to) {
        throw new MetricsError("A data inicial precisa ser anterior ou igual à final.");
    }

    if (bucketRanges(range, grouping).length > MAX_BUCKETS) {
        throw new MetricsError("Intervalo grande demais para esse agrupamento; use semana ou mês.");
    }
}

export class MetricsError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "MetricsError";
    }
}

// ---------- Derived figures ----------

export function findFlow(flows: StageFlow[], stageId: number): StageFlow {
    return flows.find((flow) => flow.stageId === stageId) ?? { stageId, received: 0, delivered: 0, defective: 0 };
}

/** Share of the pieces taken out of a stage that were defective, from 0 to 1. */
export function defectRate(flow: StageFlow): number {
    const taken = flow.delivered + flow.defective;
    return taken === 0 ? 0 : flow.defective / taken;
}

/**
 * How much of the period's cut a stage handled, from 0 to 1 (may pass 1 when it works on older cuts).
 * Work stages count the good pieces they delivered; the final stage counts what arrived finished.
 * Null when nothing was cut.
 */
export function shareOfCut(flow: StageFlow, isFinal: boolean, cuts: CutTotals): number | null {
    if (cuts.pieces === 0) {
        return null;
    }

    const handled = isFinal ? flow.received : flow.delivered;
    return handled / cuts.pieces;
}

/** Adds up several buckets into one, e.g. many months into a single total. */
export function sumBuckets(buckets: MetricsBucket[], range: DateRange): MetricsBucket {
    const flows = new Map<number, StageFlow>();

    for (const flow of buckets.flatMap((bucket) => bucket.flows)) {
        const total = flows.get(flow.stageId) ?? { stageId: flow.stageId, received: 0, delivered: 0, defective: 0 };
        total.received += flow.received;
        total.delivered += flow.delivered;
        total.defective += flow.defective;
        flows.set(flow.stageId, total);
    }

    return {
        range,
        cuts: {
            pieces: buckets.reduce((sum, bucket) => sum + bucket.cuts.pieces, 0),
            launches: buckets.reduce((sum, bucket) => sum + bucket.cuts.launches, 0),
        },
        flows: [...flows.values()],
    };
}
