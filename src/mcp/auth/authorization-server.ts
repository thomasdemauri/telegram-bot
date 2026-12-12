import type { OAuthMetadata } from "@modelcontextprotocol/server";

/** Where Supabase Auth publishes its OAuth 2.1 metadata (RFC 8414 path insertion). */
function discoveryUrl(supabaseUrl: URL): URL {
    return new URL("/.well-known/oauth-authorization-server/auth/v1", supabaseUrl);
}

/** Fails at startup when the OAuth server is off, instead of on the first login. */
export async function fetchAuthorizationServerMetadata(supabaseUrl: URL): Promise<OAuthMetadata> {
    const response = await fetch(discoveryUrl(supabaseUrl));

    if (!response.ok) {
        throw new Error(
            `Supabase OAuth metadata unavailable (${response.status}). ` +
                "Enable it in the dashboard: Authentication → OAuth Server.",
        );
    }

    return await response.json();
}
