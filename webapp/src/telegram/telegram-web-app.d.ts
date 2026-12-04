/** Minimal typing for the parts of the Telegram Mini App API this app uses. */
interface TelegramWebApp {
    platform: string;
    colorScheme: "light" | "dark";
    ready(): void;
    expand(): void;
    sendData(data: string): void;
}

interface Window {
    Telegram?: {
        WebApp: TelegramWebApp;
    };
}
