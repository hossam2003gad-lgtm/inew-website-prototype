import type { LocaleCode, LocaleMeta, LocalePack, LocalizedString } from "../../types/i18n";
import { AR_PACK } from "./ar";
import { EN_PACK } from "./en";
import { DE_PACK, ES_PACK, FR_PACK, RU_PACK, ZH_PACK } from "./locales";

export const LOCALES: Record<LocaleCode, LocalePack> = {
  en: EN_PACK,
  ar: AR_PACK,
  fr: FR_PACK,
  es: ES_PACK,
  ru: RU_PACK,
  zh: ZH_PACK,
  de: DE_PACK,
};

export const LOCALES_META: LocaleMeta[] = [
  EN_PACK.meta,
  AR_PACK.meta,
  FR_PACK.meta,
  ES_PACK.meta,
  RU_PACK.meta,
  ZH_PACK.meta,
  DE_PACK.meta,
];

export function resolveLocalized(
  value: LocalizedString | string | undefined,
  locale: LocaleCode,
  fallback = ""
): string {
  if (!value) return fallback;
  if (typeof value === "string") return value;
  return value[locale] ?? value.en ?? fallback;
}
