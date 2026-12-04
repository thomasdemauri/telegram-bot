/**
 * UTF-8 safe base64url encoding (URL-friendly: no "+", "/" or "=").
 * Shorter than encodeURIComponent(JSON) and keeps accents intact.
 */
export function encodeBase64Url(text: string): string {
    const bytes = new TextEncoder().encode(text);
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");

    return btoa(binary)
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, "");
}
