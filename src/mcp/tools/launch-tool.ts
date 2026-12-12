import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { findColor, findStage } from "../../domain/catalog.ts";
import { LaunchError } from "../../domain/errors.ts";
import type { LaunchSubmission } from "../../domain/launch.ts";
import { type LaunchReceipt, saveLaunch } from "../../services/launch-service.ts";
import { errorResult, jsonResult } from "../tool-result.ts";

const itemSchema = z.object({
    colorId: z.number().int().positive(),
    quantity: z.number().int().nonnegative().describe("Good pieces that arrive at the destination stage."),
    defective: z.number().int().nonnegative().default(0)
        .describe("Pieces discarded when leaving the origin stage. Must be 0 for a new entry."),
});

const inputSchema = z.object({
    fromStageId: z.number().int().positive().nullable()
        .describe("Origin stage. null for a new entry (freshly cut pieces)."),
    toStageId: z.number().int().positive().describe("Destination stage."),
    items: z.array(itemSchema).min(1).max(100).describe("One item per color; a color may appear only once."),
});

type LaunchInput = z.infer<typeof inputSchema>;

export function registerLaunchTool(server: McpServer, authUserId: string): void {
    server.registerTool(
        "register_launch",
        {
            title: "Registrar lançamento",
            description: "Moves pieces from one stage to another, per color, in a single atomic launch. " +
                "Pieces taken from the origin (quantity + defective) cannot exceed its current balance. " +
                "Pieces in a final stage cannot be moved. Use get_catalog for IDs and get_stock for balances. " +
                "Rejections come back as an error message explaining the broken rule; nothing is saved then.",
            inputSchema,
            annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        },
        async (input) => {
            try {
                const receipt = await saveLaunch(toSubmission(input), authUserId);
                return jsonResult(toReceiptView(receipt));
            } catch (error) {
                if (error instanceof LaunchError) {
                    return errorResult(error.message);
                }
                throw error;
            }
        },
    );
}

function toSubmission(input: LaunchInput): LaunchSubmission {
    return {
        fromStageId: input.fromStageId,
        toStageId: input.toStageId,
        items: input.items,
    };
}

function toReceiptView({ launchId, submission, catalog }: LaunchReceipt) {
    const items = submission.items.map((item) => ({
        colorId: item.colorId,
        colorName: findColor(catalog, item.colorId)?.name,
        quantity: item.quantity,
        defective: item.defective,
    }));

    return {
        launchId,
        from: submission.fromStageId === null ? "Entrada" : findStage(catalog, submission.fromStageId)?.name,
        to: findStage(catalog, submission.toStageId)?.name,
        items,
        totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
        totalDefective: items.reduce((sum, item) => sum + item.defective, 0),
    };
}
