import { defineConfig } from "vite";

import vue from "@vitejs/plugin-vue";
import { sentryVitePlugin } from "@sentry/vite-plugin";

import path from "path";
import { fileURLToPath } from "url";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Release name shared by the runtime (events) and the build (source maps).
// Netlify exposes the deployed commit as COMMIT_REF.
const release = process.env.VITE_SENTRY_RELEASE || process.env.COMMIT_REF || "";

// Source maps are only uploaded when a Sentry auth token is present (Netlify
// build secret), so local builds, CI and previews without it are unaffected.
const uploadSourceMaps = Boolean(process.env.SENTRY_AUTH_TOKEN);

export default defineConfig({
  plugins: [
    vue(),
    uploadSourceMaps &&
      sentryVitePlugin({
        authToken: process.env.SENTRY_AUTH_TOKEN,
        org: process.env.SENTRY_ORG || "cosmotech-5x",
        project: process.env.SENTRY_PROJECT || "sound-realms-web",
        // The DSN region is de.sentry.io, so the API lives there too.
        url: process.env.SENTRY_URL || "https://de.sentry.io",
        release: release ? { name: release } : undefined,
        telemetry: false,
        sourcemaps: {
          // Don't ship the maps to visitors; Sentry keeps its own copy.
          filesToDeleteAfterUpload: ["dist/**/*.map"],
        },
      }),
  ],
  define: {
    ...(process.env.NODE_ENV === "development" ? { global: "window" } : {}),
    __SENTRY_RELEASE__: JSON.stringify(release),
  },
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
    cssCodeSplit: false,
    // "hidden" emits maps without a sourceMappingURL comment.
    sourcemap: uploadSourceMaps ? "hidden" : false
  }
});
