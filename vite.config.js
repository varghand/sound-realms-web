import { defineConfig } from "vite";

import vue from "@vitejs/plugin-vue";

import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [vue()],
  define: process.env.NODE_ENV === "development" ? { global: "window" } : {},
  server: {
    port: 8080
  },
  resolve: {
    alias: {
      "@": path.resolve(dirname, "/src"),
      "~@": path.resolve(dirname, "/src")
    }
  },
  build: {
    chunkSizeWarningLimit: 600,
    cssCodeSplit: false
  }
});
