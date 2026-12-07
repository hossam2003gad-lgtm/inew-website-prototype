import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { LOCALES, LOCALES_META, resolveLocalized } from "../data/i18n/index";
import type { LocaleCode, LocaleMeta, LocalePack, LocalizedString } from "../types/i18n";
import { useRouter } from "./RouterContext";

const LOCALE_STORAGE_KEY = "inew_locale_v1";
const VALID_LOCALES = new Set<LocaleCode>(["en", "ar", "fr", "es", "ru", "zh", "de"]);

interface I18nContextValue {
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  pack: LocalePack;
  localesMeta: LocaleMeta[];
  resolveText: (value: LocalizedString | string | undefined, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getRouteTitleSuffix(pathname: string, pack: LocalePack): string {
  if (pathname === "/map") return pack.map.heading;
  if (pathname === "/issue") return pack.issue.heading;
  if (pathname.startsWith("/declaration")) return pack.declaration.heading;
  if (pathname === "/conferences") return pack.declaration.conferencesHeading;
  if (pathname === "/monitor") return pack.monitor.heading;
  if (pathname === "/latest") return pack.latest.heading;
  if (pathname.startsWith("/publications")) return pack.publications.heading;
  if (pathname.startsWith("/take-action")) return pack.takeAction.heading;
  if (pathname === "/about") return pack.about.heading;
  if (pathname === "/resources") return pack.resources.heading;
  if (pathname === "/privacy") return pack.legal.privacyTitle;
  if (pathname === "/accessibility") return pack.legal.accessibilityTitle;
  if (pathname === "/jobs") return pack.legal.jobsTitle;
  if (pathname === "/contact") return pack.legal.contactTitle;
  if (pathname.startsWith("/portal")) return pack.portal.gatewayBadge;
  return pack.meta.tagline;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { pathname, query } = useRouter();

  const [locale, setLocaleState] = useState<LocaleCode>(() => {
    if (typeof window === "undefined") return "en";
    const urlLang = new URLSearchParams(window.location.search).get("lang") as LocaleCode | null;
    if (urlLang && VALID_LOCALES.has(urlLang)) return urlLang;
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as LocaleCode | null;
      if (saved && VALID_LOCALES.has(saved)) return saved;
    } catch {
      // Ignore storage errors
    }
    return "en";
  });

  useEffect(() => {
    const urlLang = query.get("lang") as LocaleCode | null;
    if (urlLang && VALID_LOCALES.has(urlLang) && urlLang !== locale) {
      setLocaleState(urlLang);
    }
  }, [query, locale]);

  const setLocale = useCallback((next: LocaleCode) => {
    if (!VALID_LOCALES.has(next)) return;
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const pack = LOCALES[locale] ?? LOCALES.en;
  const dir = pack.meta.dir;
  const isRtl = dir === "rtl";

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = pack.meta.htmlLang;
    document.documentElement.dir = dir;
    const suffix = getRouteTitleSuffix(pathname, pack);
    document.title = `${pack.meta.siteTitle} — ${suffix}`;
  }, [dir, pack, pathname]);

  const resolveText = useCallback(
    (value: LocalizedString | string | undefined, fallback = "") =>
      resolveLocalized(value, locale, fallback),
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      dir,
      isRtl,
      pack,
      localesMeta: LOCALES_META,
      resolveText,
    }),
    [locale, setLocale, dir, isRtl, pack, resolveText]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
