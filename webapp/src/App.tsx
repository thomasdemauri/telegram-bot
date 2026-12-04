import { BlockedScreen, type BlockedReason } from "./components/BlockedScreen";
import { loadFormData } from "./launch/load-form-data";
import { LaunchScreen } from "./screens/LaunchScreen";
import { isInsideTelegram } from "./telegram/telegram";

const formData = loadFormData();

/** Outside Telegram is only allowed in local development, to preview the UI. */
function getBlockedReason(): BlockedReason | null {
    if (!isInsideTelegram() && !import.meta.env.DEV) return "outside-telegram";
    if (formData === null) return "missing-data";
    return null;
}

export function App() {
    const blockedReason = getBlockedReason();

    if (blockedReason) {
        return <BlockedScreen reason={blockedReason} />;
    }

    return <LaunchScreen formData={formData!} />;
}
