import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/** Money and times written the way the current language writes them. Fares are in US dollars. */
export function useFormat() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;

  return useMemo(() => {
    const moneyFormat = new Intl.NumberFormat(language, { style: "currency", currency: "USD" });
    const timeFormat = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short" });
    const monthFormat = new Intl.DateTimeFormat(language, { month: "long", year: "numeric" });
    return {
      money: (amount: number) => moneyFormat.format(amount),
      /** A month given as `2026-12`, written as "December 2026". */
      monthName: (month: string) => {
        const [year, monthNumber] = month.split("-").map(Number);
        return monthFormat.format(new Date(year, monthNumber - 1, 1));
      },
      dateTime: (iso: string) => timeFormat.format(new Date(iso))
    };
  }, [language]);
}
