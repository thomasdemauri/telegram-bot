import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { loadCatalog } from "../../services/catalog-service.ts";
import { jsonResult } from "../tool-result.ts";

export function registerCatalogTool(server: McpServer): void {
    server.registerTool(
        "get_catalog",
        {
            title: "Etapas e cores",
            description: "Lists production stages (in order) and colors with their IDs. " +
                "Call this first: the other tools take stage and color IDs. " +
                "A final stage (isFinal) holds finished pieces; nothing leaves it.",
            inputSchema: z.object({}),
            annotations: { readOnlyHint: true, openWorldHint: false },
        },
        async () => jsonResult(await loadCatalog()),
    );
}
