import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    // Relative paths so the build works under any GitHub Pages sub-path (/<repo>/).
    base: "./",
    plugins: [react(), tailwindcss()],
    server: {
        // Lets the dev server be opened through a Cloudflare quick tunnel (testing inside Telegram).
        allowedHosts: [".trycloudflare.com"],
    },
});
