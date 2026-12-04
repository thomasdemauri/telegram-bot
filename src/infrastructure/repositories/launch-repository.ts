import type { LaunchSubmission } from "../../domain/launch.ts";
import type { DbExecutor } from "../database.ts";
import { launches, movements } from "../schema/schema.ts";

/** Inserts the launch header and all its items. Must run inside a transaction. */
export async function insertLaunch(
    submission: LaunchSubmission,
    telegramUserId: number,
    executor: DbExecutor,
): Promise<number> {
    const [launch] = await executor
        .insert(launches)
        .values({
            fromStageId: submission.fromStageId,
            toStageId: submission.toStageId,
            telegramUserId,
        })
        .returning({ id: launches.id });

    await executor.insert(movements).values(
        submission.items.map((item) => ({
            launchId: launch.id,
            colorId: item.colorId,
            quantity: item.quantity,
            defective: item.defective,
        })),
    );

    return launch.id;
}
