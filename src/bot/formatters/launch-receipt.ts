import { type Catalog, findColor, findStage } from "../../domain/catalog.ts";
import type { LaunchItem } from "../../domain/launch.ts";
import type { LaunchReceipt } from "../../services/launch-service.ts";
import { formatNumber } from "./number.ts";

/**
 * Example:
 *   ✅ Lançamento #12 registrado
 *   Jeferson → Larissa
 *     • Vermelho: 248 (2 com defeito)
 *     • Azul: 100
 *   Total: 348
 *   Defeitos: 2
 */
export function formatLaunchReceipt({ launchId, submission, catalog }: LaunchReceipt): string {
    const fromName = submission.fromStageId === null
        ? "Entrada"
        : findStage(catalog, submission.fromStageId)?.name;
    const toName = findStage(catalog, submission.toStageId)?.name;

    const total = sum(submission.items, (item) => item.quantity);
    const defects = sum(submission.items, (item) => item.defective);

    return [
        `✅ Lançamento #${launchId} registrado`,
        `${fromName} → ${toName}`,
        ...submission.items.map((item) => formatItem(item, catalog)),
        `Total: ${formatNumber(total)}`,
        ...(defects > 0 ? [`Defeitos: ${formatNumber(defects)}`] : []),
    ].join("\n");
}

function formatItem(item: LaunchItem, catalog: Catalog): string {
    const color = findColor(catalog, item.colorId)?.name;
    const defects = item.defective > 0 ? ` (${formatNumber(item.defective)} com defeito)` : "";
    return `  • ${color}: ${formatNumber(item.quantity)}${defects}`;
}

function sum(items: LaunchItem[], pick: (item: LaunchItem) => number): number {
    return items.reduce((total, item) => total + pick(item), 0);
}
