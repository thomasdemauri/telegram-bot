function getWebApp(): TelegramWebApp | undefined {
    return window.Telegram?.WebApp;
}

/** Outside Telegram (a normal browser) the platform is "unknown". */
export function isInsideTelegram(): boolean {
    const platform = getWebApp()?.platform;
    return platform !== undefined && platform !== "unknown";
}

export function initTelegram(): void {
    const webApp = getWebApp();
    webApp?.ready();
    webApp?.expand();
}

export function getColorScheme(): "light" | "dark" {
    if (isInsideTelegram()) {
        return getWebApp()!.colorScheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Sends the payload to the bot as a `web_app_data` message. Telegram closes the app afterwards.
 * In a normal browser (local development) it just logs the payload.
 */
export function sendToBot(payload: unknown): void {
    const data = JSON.stringify(payload);

    if (!isInsideTelegram()) {
        console.info("[dev] sendData:", payload);
        alert(`[dev] Enviado ao bot:\n${data}`);
        return;
    }

    getWebApp()!.sendData(data);
}
