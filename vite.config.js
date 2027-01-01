import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
    cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : "node_modules/.vite",
    plugins: [react(), tailwindcss()],
}));
