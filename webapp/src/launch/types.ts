/**
 * Contract with the bot. Must match (project root):
 *   - LaunchFormData   → src/services/launch-form-service.ts
 *   - LaunchSubmission → src/domain/launch.ts
 */

export interface Stage {
    id: number;
    name: string;
    position: number;
    isFinal: boolean;
}

export interface Color {
    id: number;
    name: string;
}

export interface StockBalance {
    stageId: number;
    colorId: number;
    quantity: number;
}

/** Received from the bot in the URL hash. */
export interface LaunchFormData {
    userId: number;
    stages: Stage[];
    colors: Color[];
    stock: StockBalance[];
}

/** Per color: good pieces that move on, and defective pieces discarded at the origin. */
export interface LaunchItem {
    colorId: number;
    quantity: number;
    defective: number;
}

/** Sent back to the bot with `sendData`. `fromStageId = null` means a new entry (cutting). */
export interface LaunchSubmission {
    userId: number;
    fromStageId: number | null;
    toStageId: number;
    items: LaunchItem[];
}
