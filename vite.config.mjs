import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/",
  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,
    hmr: {
      protocol: "ws",
      host: "localhost",
      port: 5173,
      clientPort: 5173,
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      includeAssets: [
        "favicon.ico",
        "icons/icon-120.png",
        "icons/icon-152.png",
        "icons/icon-180.png",
      ],
      manifest: {
        name: "IsoFind - Tra cứu cô lập thiết bị",
        short_name: "IsoFind",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#1c1c1e",
        theme_color: "#1c1c1e",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/icon-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable any",
          },
        ],
      },

      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json}"],
        navigateFallback: "/index.html",
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Only same-origin HTTP(S) app assets are eligible. This excludes
            // chrome-extension:, moz-extension:, and other non-web schemes.
            urlPattern: ({ url, request }) =>
              (url.protocol === "http:" || url.protocol === "https:") &&
              url.origin === self.location.origin &&
              ["document", "script", "style", "image", "font"].includes(
                request.destination,
              ),
            handler: "NetworkFirst",
            options: {
              cacheName: "isofind-app-assets",
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  build: {
    outDir: "dist",
  },
});
