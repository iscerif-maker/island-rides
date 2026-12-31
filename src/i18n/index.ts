import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import km from "./locales/km.json";

/**
 * To add a language: add `locales/<code>.json` with the same keys as `en.json`,
 * then add it here. English is the source and the fallback.
 */
export const LANGUAGES = [
  { code: "en", name: "English", messages: en },
  { code: "km", name: "ខ្មែរ", messages: km }
] as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: Object.fromEntries(LANGUAGES.map((l) => [l.code, { translation: l.messages }])),
    fallbackLng: "en",
    supportedLngs: LANGUAGES.map((l) => l.code),
    // "en-GB" and "km-KH" use "en" and "km".
    nonExplicitSupportedLngs: true,
    interpolation: { escapeValue: false }
  });

function setDocumentLanguage(language: string) {
  if (typeof document !== "undefined") document.documentElement.lang = language;
}
setDocumentLanguage(i18n.resolvedLanguage ?? "en");
i18n.on("languageChanged", setDocumentLanguage);

export default i18n;
