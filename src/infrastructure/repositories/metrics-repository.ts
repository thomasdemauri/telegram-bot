import { sql } from "drizzle-orm";
import type { CutTotals, StageFlow } from "../../domain/metrics.ts";
import { db, type DbExecutor } from "../database.ts";

interface StageFlowRow extends Record<string, unknown> {
    stage_id: number;
    received: number;
    delivered: number;
    defective: number;
}

interface CutTotalsRow extends Record<string, unknown> {
    pieces: number;
    launches: number;
}

/**
 * Per stage since the given date: pieces that arrived (to_stage),
 * good pieces that left (from_stage) and defective pieces discarded on the way out.
 */
export async function findStageFlowsSince(since: Date, executor: DbExecutor = db): Promise<StageFlow[]> {
    const rows = await executor.execute<StageFlowRow>(sql`
        SELECT
            stage_id,
            SUM(received)::int AS received,
            SUM(delivered)::int AS delivered,
            SUM(defective)::int AS defective
        FROM (
            SELECT l.to_stage_id AS stage_id, m.quantity AS received, 0 AS delivered, 0 AS defective
            FROM movements m
            JOIN launches l ON l.id = m.launch_id
            WHERE l.created_at >= ${since.toISOString()}::timestamptz

            UNION ALL

            SELECT l.from_stage_id AS stage_id, 0 AS received, m.quantity AS delivered, m.defective AS defective
            FROM movements m
            JOIN launches l ON l.id = m.launch_id
            WHERE l.from_stage_id IS NOT NULL
              AND l.created_at >= ${since.toISOString()}::timestamptz
        ) AS flows
        GROUP BY stage_id
    `);

    return rows.map((row) => ({
        stageId: row.stage_id,
        received: row.received,
        delivered: row.delivered,
        defective: row.defective,
    }));
}

/** New entries (launches without an origin stage) since the given date. */
export async function findCutTotalsSince(since: Date, executor: DbExecutor = db): Promise<CutTotals> {
    const [row] = await executor.execute<CutTotalsRow>(sql`
        SELECT COALESCE(SUM(m.quantity), 0)::int AS pieces, COUNT(DISTINCT l.id)::int AS launches
        FROM launches l
        JOIN movements m ON m.launch_id = l.id
        WHERE l.from_stage_id IS NULL
          AND l.created_at >= ${since.toISOString()}::timestamptz
    `);

    return { pieces: row.pieces, launches: row.launches };
}
