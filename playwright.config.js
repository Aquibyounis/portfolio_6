import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
    testDir: "./tests",
    workers: 2,
    use: { baseURL },
    projects: [
        { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
        {
            name: "mobile-reduced-motion",
            use: { viewport: { width: 390, height: 844 }, reducedMotion: "reduce" },
        },
    ],
    webServer: [
        {
            command:
                "node node_modules/vite/bin/vite.js build && node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort",
            url: baseURL,
        },
        {
            command:
                "node node_modules/vite/bin/vite.js --mode e2e --bypass-lock --host 127.0.0.1 --port 5174 --strictPort",
            url: "http://127.0.0.1:5174",
        },
    ],
});
