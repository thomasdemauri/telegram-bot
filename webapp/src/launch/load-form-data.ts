import { sampleFormData } from "../dev/sample-form-data";
import { decodeBase64Url } from "../shared/base64url";
import type { LaunchFormData } from "./types";

/** Name of our parameter inside the hash. Must match the bot (src/services/launch-form-service.ts). */
const HASH_PARAM = "data";

/**
 * Telegram appends its own parameters to the hash, e.g.
 *   #data=eyJ1c2Vy...&tgWebAppData=...&tgWebAppPlatform=ios
 *   #data=eyJ1c2Vy...?tgWebAppData=...
 * so only our named parameter is extracted. base64url never contains "&", "?" or "=".
 */
const HASH_PARAM_PATTERN = new RegExp(`(?:^|[?&])${HASH_PARAM}=([A-Za-z0-9_-]+)`);

/**
 * Reads the form data the bot put in the URL hash.
 * Returns null when it's missing or malformed (page opened outside the bot).
 * During local development, falls back to sample data so the UI can be previewed.
 */
export function loadFormData(): LaunchFormData | null {
    const encoded = extractHashParam(window.location.hash);

    if (!encoded) {
        return import.meta.env.DEV ? sampleFormData : null;
    }

    try {
        const data: unknown = JSON.parse(decodeBase64Url(encoded));
        return isLaunchFormData(data) ? data : null;
    } catch {
        return null;
    }
}

function extractHashParam(hash: string): string | null {
    const match = hash.replace(/^#/, "").match(HASH_PARAM_PATTERN);
    return match?.[1] ?? null;
}

function isLaunchFormData(value: unknown): value is LaunchFormData {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const data = value as Record<string, unknown>;

    return Number.isInteger(data.userId)
        && Array.isArray(data.stages)
        && Array.isArray(data.colors)
        && Array.isArray(data.stock);
}
