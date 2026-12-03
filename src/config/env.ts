const TELEGRAM_API_TOKEN = Deno.env.get("TELEGRAM_API_TOKEN");

if (!TELEGRAM_API_TOKEN) {
    throw new Error("TELEGRAM_API_TOKEN missing in .env");
}

export const Environment = {
    TELEGRAM_API_TOKEN
};