import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/index.css";
import { getColorScheme, initTelegram } from "./telegram/telegram";

initTelegram();
document.documentElement.dataset.theme = getColorScheme();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
