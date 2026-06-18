import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/",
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

        runtimeCaching: [],
      },
    }),
  ],
  build: {
    outDir: "dist",
  },
});
