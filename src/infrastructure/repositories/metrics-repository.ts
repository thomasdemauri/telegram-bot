import { type SQL, sql } from "drizzle-orm";
import { type CutTotals, type DateRange, FACTORY_TIME_ZONE, type MetricsGrouping, type StageFlow } from "../../domain/metrics.ts";
import { db, type DbExecutor } from "../database.ts";

export interface MetricsFilter {
    range: DateRange;
    grouping: MetricsGrouping;
    colorId?: number;
}

/** Rows keyed by the bucket's first day, as Postgres date_trunc computes it (YYYY-MM-DD). */
export interface BucketedFlow extends StageFlow {
    bucket: string;
}

export interface BucketedCuts extends CutTotals {
    bucket: string;
}

interface StageFlowRow extends Record<string, unknown> {
    bucket: string;
    stage_id: number;
    received: number;
    delivered: number;
    defective: number;
}

interface CutTotalsRow extends Record<string, unknown> {
    bucket: string;
    pieces: number;
    launches: number;
}

/** Local day/week/month of the launch; for a total, every row falls in the range's first day. */
function bucketOf(filter: MetricsFilter): SQL {
    if (filter.grouping === "total") {
        return sql`${filter.range.from}`;
    }

    // Safe: grouping is one of the fixed literals day/week/month.
    const unit = sql.raw(`'${filter.grouping}'`);
    return sql`to_char(date_trunc(${unit}, l.created_at AT TIME ZONE ${FACTORY_TIME_ZONE}), 'YYYY-MM-DD')`;
}

/** Launches made between local midnight of `from` and local midnight after `to`; can use the created_at index. */
function launchedInRange({ range }: MetricsFilter): SQL {
    return sql`l.created_at >= (${range.from}::date)::timestamp AT TIME ZONE ${FACTORY_TIME_ZONE}
        AND l.created_at < (${range.to}::date + 1)::timestamp AT TIME ZONE ${FACTORY_TIME_ZONE}`;
}

function matchesColor({ colorId }: MetricsFilter): SQL {
    return colorId === undefined ? sql`TRUE` : sql`m.color_id = ${colorId}`;
}

/**
 * Per bucket and stage: pieces that arrived (to_stage),
 * good pieces that left (from_stage) and defective pieces discarded on the way out.
 */
export async function findStageFlows(filter: MetricsFilter, executor: DbExecutor = db): Promise<BucketedFlow[]> {
    const bucket = bucketOf(filter);
    const where = sql`${launchedInRange(filter)} AND ${matchesColor(filter)}`;

    const rows = await executor.execute<StageFlowRow>(sql`
        SELECT
            bucket,
            stage_id,
            SUM(received)::int AS received,
            SUM(delivered)::int AS delivered,
            SUM(defective)::int AS defective
        FROM (
            SELECT ${bucket} AS bucket, l.to_stage_id AS stage_id,
                   m.quantity AS received, 0 AS delivered, 0 AS defective
            FROM movements m
            JOIN launches l ON l.id = m.launch_id
            WHERE ${where}

            UNION ALL

            SELECT ${bucket} AS bucket, l.from_stage_id AS stage_id,
                   0 AS received, m.quantity AS delivered, m.defective AS defective
            FROM movements m
            JOIN launches l ON l.id = m.launch_id
            WHERE l.from_stage_id IS NOT NULL AND ${where}
        ) AS flows
        GROUP BY bucket, stage_id
    `);

    return rows.map((row) => ({
        bucket: row.bucket,
        stageId: row.stage_id,
        received: row.received,
        delivered: row.delivered,
        defective: row.defective,
    }));
}

/** New entries (launches without an origin stage) per bucket. */
export async function findCutTotals(filter: MetricsFilter, executor: DbExecutor = db): Promise<BucketedCuts[]> {
    const rows = await executor.execute<CutTotalsRow>(sql`
        SELECT ${bucketOf(filter)} AS bucket,
               SUM(m.quantity)::int AS pieces,
               COUNT(DISTINCT l.id)::int AS launches
        FROM launches l
        JOIN movements m ON m.launch_id = l.id
        WHERE l.from_stage_id IS NULL AND ${launchedInRange(filter)} AND ${matchesColor(filter)}
        GROUP BY 1
    `);

    return rows.map((row) => ({ bucket: row.bucket, pieces: row.pieces, launches: row.launches }));
}
