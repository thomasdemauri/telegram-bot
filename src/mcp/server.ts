import { McpServer, type McpRequestContext } from "@modelcontextprotocol/server";
import { userFromAuthInfo } from "./auth/token-verifier.ts";
import { registerCatalogTool } from "./tools/catalog-tool.ts";
import { registerCompareTool } from "./tools/compare-tool.ts";
import { registerLaunchTool } from "./tools/launch-tool.ts";
import { registerMetricsTool } from "./tools/metrics-tool.ts";
import { registerStockTool } from "./tools/stock-tool.ts";

const SERVER_INFO = { name: "embroidery-factory", version: "1.0.0" };

const INSTRUCTIONS = "Stock and production control for an embroidery factory. " +
    "Pieces are cut, then move through ordered stages until a final stage. " +
    "Start with get_catalog to learn stage and color IDs.";

/** One fresh server per HTTP request, bound to the user who signed in. */
export function createMcpServer({ authInfo }: McpRequestContext): McpServer {
    const user = userFromAuthInfo(authInfo);
    const server = new McpServer(SERVER_INFO, { instructions: INSTRUCTIONS });

    registerCatalogTool(server);
    registerStockTool(server);
    registerMetricsTool(server);
    registerCompareTool(server);
    registerLaunchTool(server, user.authUserId);

    return server;
}
