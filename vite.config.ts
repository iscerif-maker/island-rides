import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Makes the app installable on a phone's home screen. Icons and splash screens are
    // generated from public/logo.svg as set out in pwa-assets.config.ts.
    VitePWA({
      registerType: "autoUpdate",
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: "Island Rides",
        short_name: "Island Rides",
        description: "Book a tuk tuk on Koh Rong.",
        lang: "en",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        theme_color: "#0f766e",
        background_color: "#0f766e"
      },
      workbox: { globPatterns: ["**/*.{js,css,html,ico,png,svg}"] },
      devOptions: { enabled: true }
    })
  ],
  server: { port: 5173, host: true }
});
