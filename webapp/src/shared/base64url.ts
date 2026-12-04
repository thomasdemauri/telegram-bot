/** Reverse of the bot's encodeBase64Url (UTF-8 safe). */
export function decodeBase64Url(encoded: string): string {
    const base64 = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

    return new TextDecoder().decode(bytes);
}
