import { type Locale, t } from "./i18n";

export function formatMAD(amount: number, locale: Locale): string {
  const formatted = amount.toFixed(2);
  return `${formatted} ${t(locale, "mad")}`;
}

export function formatDate(date: string | Date, locale: Locale): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString(locale === "ar" ? "ar-MA" : "fr-MA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
