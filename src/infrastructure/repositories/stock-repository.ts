import { sql } from "drizzle-orm";
import type { StockBalance } from "../../domain/stock.ts";
import { db, type DbExecutor } from "../database.ts";

interface StockBalanceRow extends Record<string, unknown> {
    stage_id: number;
    color_id: number;
    quantity: number;
}

/**
 * Balance per stage and color = everything that entered the stage minus everything that left it.
 * Defective pieces leave the origin stage but never arrive anywhere.
 * Only positive balances are returned.
 */
const stockBalancesQuery = sql`
    SELECT stage_id, color_id, SUM(quantity)::int AS quantity
    FROM (
        SELECT l.to_stage_id AS stage_id, m.color_id, m.quantity
        FROM movements m
        JOIN launches l ON l.id = m.launch_id

        UNION ALL

        SELECT l.from_stage_id AS stage_id, m.color_id, -(m.quantity + m.defective)
        FROM movements m
        JOIN launches l ON l.id = m.launch_id
        WHERE l.from_stage_id IS NOT NULL
    ) AS entries
    GROUP BY stage_id, color_id
    HAVING SUM(quantity) > 0
`;

export async function findStockBalances(executor: DbExecutor = db): Promise<StockBalance[]> {
    const rows = await executor.execute<StockBalanceRow>(stockBalancesQuery);
    return rows.map(toStockBalance);
}

export async function findStockBalancesForStage(stageId: number, executor: DbExecutor = db): Promise<StockBalance[]> {
    const balances = await findStockBalances(executor);
    return balances.filter((balance) => balance.stageId === stageId);
}

/**
 * Serializes concurrent launches leaving the same stage until the transaction ends,
 * so two submissions can't both spend the same balance.
 */
export async function lockStage(stageId: number, executor: DbExecutor): Promise<void> {
    await executor.execute(sql`SELECT pg_advisory_xact_lock(${stageId})`);
}

function toStockBalance(row: StockBalanceRow): StockBalance {
    return {
        stageId: row.stage_id,
        colorId: row.color_id,
        quantity: row.quantity,
    };
}
