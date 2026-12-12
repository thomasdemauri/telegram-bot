import {
    bearerAuthChallengeResponse,
    createMcpHandler,
    getOAuthProtectedResourceMetadataUrl,
    oauthMetadataResponse,
    requireBearerAuth,
} from "@modelcontextprotocol/server";
import { McpEnvironment } from "../config/mcp-env.ts";
import { fetchAuthorizationServerMetadata } from "./auth/authorization-server.ts";
import { createTokenVerifier } from "./auth/token-verifier.ts";
import { oauthPageResponse } from "./oauth-pages/routes.ts";
import { createMcpServer } from "./server.ts";

const MCP_PATH = "/mcp";

const resourceServerUrl = new URL(MCP_PATH, McpEnvironment.MCP_PUBLIC_URL);
const authorizationServer = await fetchAuthorizationServerMetadata(McpEnvironment.SUPABASE_URL);
const resourceMetadataUrl = getOAuthProtectedResourceMetadataUrl(resourceServerUrl);

const metadataOptions = {
    oauthMetadata: authorizationServer,
    resourceServerUrl,
    resourceName: "Fábrica de bordados",
};

const authenticate = requireBearerAuth({
    verifier: createTokenVerifier(authorizationServer),
    resourceMetadataUrl,
});

const mcpHandler = createMcpHandler(createMcpServer, {
    onerror: (error) => console.error("MCP HTTP error:", error),
});

async function serveMcp(request: Request): Promise<Response> {
    try {
        const auth = await authenticate(request);

        if (auth instanceof Response) {
            return auth;
        }

        return await mcpHandler.fetch(request, { authInfo: auth });
    } catch (error) {
        console.error("MCP request failed:", error);
        return bearerAuthChallengeResponse(error, { resourceMetadataUrl });
    }
}

function handleRequest(request: Request): Promise<Response> | Response {
    const discovery = oauthMetadataResponse(request, metadataOptions);

    if (discovery) {
        return discovery;
    }

    const page = oauthPageResponse(request);

    if (page) {
        return page;
    }

    if (new URL(request.url).pathname === MCP_PATH) {
        return serveMcp(request);
    }

    return new Response("Not found", { status: 404 });
}

Deno.serve({ hostname: McpEnvironment.MCP_HOSTNAME, port: McpEnvironment.MCP_PORT }, handleRequest);
