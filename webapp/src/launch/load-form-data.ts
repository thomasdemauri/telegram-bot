import { sampleFormData } from "../dev/sample-form-data";
import { decodeBase64Url } from "../shared/base64url";
import type { LaunchFormData } from "./types";

/**
 * Reads the form data the bot put in the URL hash.
 * Returns null when the hash is missing or malformed (page opened outside the bot).
 * During local development, falls back to sample data so the UI can be previewed.
 */
export function loadFormData(): LaunchFormData | null {
    const hash = window.location.hash.slice(1);

    if (!hash) {
        return import.meta.env.DEV ? sampleFormData : null;
    }

    try {
        const data: unknown = JSON.parse(decodeBase64Url(hash));
        return isLaunchFormData(data) ? data : null;
    } catch {
        return null;
    }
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
