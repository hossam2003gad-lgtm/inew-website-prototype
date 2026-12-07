import type { LocaleCode } from "../types/i18n";

const LOCALE_INTL_MAP: Record<LocaleCode, string> = {
  en: "en-GB",
  ar: "ar-EG",
  fr: "fr-FR",
  es: "es-ES",
  ru: "ru-RU",
  zh: "zh-CN",
  de: "de-DE",
};

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDisplayDate(isoDate: string, locale: LocaleCode = "en"): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate.length === 7 ? `${isoDate}-01` : isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat(LOCALE_INTL_MAP[locale] ?? "en-GB", {
      day: isoDate.length > 7 ? "2-digit" : undefined,
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export function formatDateTime(isoTimestamp: string, locale: LocaleCode = "en"): string {
  if (!isoTimestamp) return "";
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  try {
    return new Intl.DateTimeFormat(LOCALE_INTL_MAP[locale] ?? "en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed);
  } catch {
    return isoTimestamp;
  }
}
