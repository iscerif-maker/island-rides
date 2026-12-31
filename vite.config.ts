import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

/** A Workbox rule: answer from the phone's saved copy, and fetch only what is not saved yet. */
function savedOnFirstUse(urlPattern: RegExp, cacheName: string, maxEntries: number, days = 365) {
  return {
    urlPattern,
    handler: "CacheFirst" as const,
    options: {
      cacheName,
      expiration: { maxEntries, maxAgeSeconds: 60 * 60 * 24 * days },
      cacheableResponse: { statuses: [0, 200] }
    }
  };
}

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
        // The app's id, scope and start address are left to the plugin, which sets them to the
        // folder the app is published in.
        name: "Island Rides",
        short_name: "Island Rides",
        description: "Book a tuk tuk on Koh Rong.",
        lang: "en",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#0f766e",
        background_color: "#0f766e"
      },
      workbox: {
        // The whole app is saved on the phone when it is first opened, so it opens with no connection.
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
        // Things that come from other sites are saved the first time they are used:
        // the fonts and the reader for payment screenshots. The map is drawn by the app itself.
        runtimeCaching: [
          savedOnFirstUse(/^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i, "fonts", 30),
          savedOnFirstUse(/^https:\/\/cdn\.jsdelivr\.net\/npm\/(tesseract\.js|@tesseract\.js-data)[^/]*\/.*/i, "screenshot-reader", 10)
        ]
      },
      devOptions: { enabled: true }
    })
  ],
  // One fixed port, because Google sign-in only allows the addresses listed in firebase.json.
  // `host: true` also serves the app to phones on the same Wi-Fi.
  server: { port: 5198, strictPort: true, host: true },
  preview: { port: 5199, strictPort: true, host: true }
});
