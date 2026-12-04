import { BlockedScreen } from "./components/BlockedScreen";
import { loadFormData } from "./launch/load-form-data";
import { LaunchScreen } from "./screens/LaunchScreen";
import { isInsideTelegram } from "./telegram/telegram";

const formData = loadFormData();

/** Outside Telegram only allowed in local development, to preview the UI. */
const canOpen = formData !== null && (isInsideTelegram() || import.meta.env.DEV);

export function App() {
    if (!canOpen) {
        return <BlockedScreen />;
    }

    return <LaunchScreen formData={formData!} />;
}
