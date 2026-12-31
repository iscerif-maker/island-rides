import {
  combinePresetAndAppleSplashScreens,
  defineConfig,
  minimal2023Preset
} from "@vite-pwa/assets-generator/config";

// Every app icon and iPhone/iPad splash screen is generated from the one logo file.
export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: combinePresetAndAppleSplashScreens(minimal2023Preset, {
    padding: 0.3,
    resizeOptions: { background: "#0f766e", fit: "contain" },
    linkMediaOptions: { log: false, addMediaScreen: true, basePath: "/", xhtml: false }
  }),
  images: ["public/logo.svg"]
});
