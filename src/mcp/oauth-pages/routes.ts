import { McpEnvironment } from "../../config/mcp-env.ts";

/** Supabase sends the browser here (Site URL + Authorization Path) to sign in and approve a client. */
export const CONSENT_PATH = "/oauth/consent";

const SUPABASE_JS_ORIGIN = "https://esm.sh";

interface StaticPage {
    file: string;
    contentType: string;
}

const STATIC_PAGES: Record<string, StaticPage> = {
    [CONSENT_PATH]: { file: "consent.html", contentType: "text/html; charset=utf-8" },
    "/oauth/consent.js": { file: "consent.js", contentType: "text/javascript; charset=utf-8" },
    "/oauth/consent.css": { file: "consent.css", contentType: "text/css; charset=utf-8" },
};

const CONFIG_PATH = "/oauth/config.json";

/** Approving access is a sensitive click: no framing (clickjacking) and only the scripts we expect. */
function securityHeaders(): HeadersInit {
    const csp = [
        "default-src 'none'",
        `script-src 'self' ${SUPABASE_JS_ORIGIN}`,
        "style-src 'self'",
        `connect-src 'self' ${McpEnvironment.SUPABASE_URL.origin} ${SUPABASE_JS_ORIGIN}`,
        "img-src 'self' https: data:",
        "form-action 'self'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
    ].join("; ");

    return {
        "Content-Security-Policy": csp,
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
    };
}

async function serveStaticPage(page: StaticPage): Promise<Response> {
    const body = await Deno.readTextFile(new URL(page.file, import.meta.url));
    return new Response(body, { headers: { ...securityHeaders(), "Content-Type": page.contentType } });
}

function serveConfig(): Response {
    const config = {
        supabaseUrl: McpEnvironment.SUPABASE_URL.origin,
        supabasePublishableKey: McpEnvironment.SUPABASE_PUBLISHABLE_KEY,
    };
    return Response.json(config, { headers: securityHeaders() });
}

/** Returns undefined when the path isn't one of the login pages. */
export function oauthPageResponse(request: Request): Promise<Response> | Response | undefined {
    if (request.method !== "GET") {
        return undefined;
    }

    const { pathname } = new URL(request.url);

    if (pathname === CONFIG_PATH) {
        return serveConfig();
    }

    const page = STATIC_PAGES[pathname];
    return page ? serveStaticPage(page) : undefined;
}
