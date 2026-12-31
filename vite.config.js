import { readdirSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
    define: {
        "import.meta.env.MODEL_FILES": JSON.stringify(
            readdirSync("public/models/bleach").filter((name) => name.endsWith(".glb")),
        ),
    },
    cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : "node_modules/.vite",
    plugins: [react(), tailwindcss()],
}));
