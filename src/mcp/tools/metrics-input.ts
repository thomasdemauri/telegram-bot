import * as z from "zod";

export const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const colorIdSchema = z.number().int().positive().optional()
    .describe("Only count this color. Omit for all colors.");

export const SHARE_OF_CUT_HELP = "shareOfCut (0 to 1) = good pieces a stage delivered ÷ pieces cut in the same period " +
    "(for the final stage: pieces finished ÷ pieces cut), i.e. how much of the period's production that person did. " +
    "It can pass 1 when a stage works on pieces cut earlier. defectRate = defective ÷ (delivered + defective). " +
    "Days, weeks and months use America/Sao_Paulo time.";
