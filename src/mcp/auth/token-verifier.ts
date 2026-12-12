import { type AuthInfo, type OAuthMetadata, OAuthError, OAuthErrorCode, type OAuthTokenVerifier } from "@modelcontextprotocol/server";
import { createRemoteJWKSet, type JWTPayload, jwtVerify } from "jose";
import { findMcpUser, type McpUser } from "../../infrastructure/repositories/mcp-user-repository.ts";

/** Every Supabase user token carries this audience; `client_id` is what sets OAuth tokens apart. */
const SUPABASE_AUDIENCE = "authenticated";
const ALLOWED_ALGORITHMS = ["ES256", "RS256"];

/** OAuth's 403: a valid login that isn't allowed in. Not in the SDK enum, but mapped to 403 by bearerAuthChallengeResponse. */
const INSUFFICIENT_SCOPE = "insufficient_scope";

export interface McpAuthExtra extends Record<string, unknown> {
    user: McpUser;
}

/**
 * Accepts only Supabase access tokens issued through the OAuth flow,
 * signed by the project's keys, unexpired, and whose user is in mcp_users.
 */
export function createTokenVerifier(metadata: OAuthMetadata): OAuthTokenVerifier {
    if (typeof metadata.jwks_uri !== "string") {
        throw new Error("Supabase OAuth metadata has no jwks_uri");
    }

    const keys = createRemoteJWKSet(new URL(metadata.jwks_uri));

    return {
        async verifyAccessToken(token: string): Promise<AuthInfo> {
            const claims = await verifySignature(token, keys, metadata.issuer);
            const clientId = requireStringClaim(claims, "client_id");
            const userId = requireStringClaim(claims, "sub");
            const user = await requireAllowedUser(userId);

            return {
                token,
                clientId,
                scopes: [],
                expiresAt: claims.exp,
                extra: { user } satisfies McpAuthExtra,
            };
        },
    };
}

async function verifySignature(
    token: string,
    keys: ReturnType<typeof createRemoteJWKSet>,
    issuer: string,
): Promise<JWTPayload> {
    try {
        const { payload } = await jwtVerify(token, keys, {
            issuer,
            audience: SUPABASE_AUDIENCE,
            algorithms: ALLOWED_ALGORITHMS,
            requiredClaims: ["exp", "sub"],
        });
        return payload;
    } catch {
        throw new OAuthError(OAuthErrorCode.InvalidToken, "Invalid or expired token");
    }
}

function requireStringClaim(claims: JWTPayload, name: string): string {
    const value = claims[name];

    if (typeof value !== "string" || value === "") {
        throw new OAuthError(OAuthErrorCode.InvalidToken, `Token has no ${name}`);
    }

    return value;
}

async function requireAllowedUser(authUserId: string): Promise<McpUser> {
    const user = await findMcpUser(authUserId);

    if (!user) {
        throw new OAuthError(INSUFFICIENT_SCOPE, "User is not allowed to use this server");
    }

    return user;
}

export function userFromAuthInfo(authInfo: AuthInfo | undefined): McpUser {
    const user = (authInfo?.extra as McpAuthExtra | undefined)?.user;

    if (!user) {
        throw new Error("MCP request reached the server without an authenticated user");
    }

    return user;
}
