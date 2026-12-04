import { findColor, findStage } from "../../domain/catalog.ts";
import type { LaunchReceipt } from "../../services/launch-service.ts";

/**
 * Example:
 *   ✅ Lançamento #12 registrado
 *   Corte → Costura 1
 *     • Vermelho: 250
 *     • Azul: 100
 *   Total: 350
 */
export function formatLaunchReceipt({ launchId, submission, catalog }: LaunchReceipt): string {
    const fromName = submission.fromStageId === null
        ? "Entrada"
        : findStage(catalog, submission.fromStageId)?.name;
    const toName = findStage(catalog, submission.toStageId)?.name;

    const lines = submission.items.map((item) => {
        const color = findColor(catalog, item.colorId)?.name;
        return `  • ${color}: ${item.quantity}`;
    });

    const total = submission.items.reduce((sum, item) => sum + item.quantity, 0);

    return [
        `✅ Lançamento #${launchId} registrado`,
        `${fromName} → ${toName}`,
        ...lines,
        `Total: ${total}`,
    ].join("\n");
}
