import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  deleteCookie,
  getCookie,
  readAllSiteCookies,
  setCookie,
  type CookieConsentLevel,
  type ParsedCookieEntry,
} from "../utils/cookies";
import { useI18n } from "./I18nContext";
import { useRouter } from "./RouterContext";

const CONSENT_STORAGE_KEY = "inew_cookie_consent_v1";
const ANALYTICS_STORAGE_KEY = "inew_visitor_telemetry_v1";

export type DeviceCategory = "Desktop" | "Tablet" | "Mobile";

export type TelemetryEventType =
  | "pageview"
  | "scroll_depth"
  | "dwell_time"
  | "globe_country_click"
  | "globe_export"
  | "chatbot_query"
  | "publication_view"
  | "appeal_copy"
  | "newsletter_signup";

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  sessionId: string;
  visitorId: string;
  type: TelemetryEventType;
  path: string;
  locale: string;
  device: DeviceCategory;
  viewport: string;
  browser: string;
  os: string;
  label?: string;
  value?: number;
  isBaseline?: boolean;
}

export interface AnalyticsSummary {
  totalConsentedSessions: number;
  totalPageViews: number;
  avgDwellSeconds: number;
  optInRatePct: number;
  deviceBreakdown: Record<DeviceCategory, number>;
  scrollFunnel: Record<25 | 50 | 75 | 100, number>;
  topRoutes: Array<{ path: string; views: number; avgDwellSec: number }>;
  topCountries: Array<{ country: string; clicks: number }>;
  localeBreakdown: Array<{ locale: string; count: number }>;
  recentEvents: TelemetryEvent[];
}

interface StoredAnalytics {
  optInAllCount: number;
  optInEssentialCount: number;
  events: TelemetryEvent[];
}

interface AnalyticsContextValue {
  consent: CookieConsentLevel;
  setConsentLevel: (level: "all" | "essential") => void;
  resetConsentChoice: () => void;
  activeCookies: ParsedCookieEntry[];
  refreshCookies: () => void;
  summary: AnalyticsSummary;
  trackEvent: (
    type: TelemetryEventType,
    opts?: { label?: string; value?: number; path?: string }
  ) => void;
  clearTelemetry: () => void;
  exportAnalyticsCsv: () => void;
}

const AnalyticsContext = createContext<AnalyticsContextValue | null>(null);

function detectDevice(): {
  device: DeviceCategory;
  viewport: string;
  browser: string;
  os: string;
} {
  if (typeof window === "undefined") {
    return { device: "Desktop", viewport: "1440x900", browser: "Chrome", os: "Windows" };
  }
  const w = window.innerWidth;
  const device: DeviceCategory = w < 768 ? "Mobile" : w < 1024 ? "Tablet" : "Desktop";
  const viewport = `${w}x${window.innerHeight}`;
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
    ? "Firefox"
    : /Safari\//.test(ua) && !/Chrome\//.test(ua)
    ? "Safari"
    : "Chrome";
  const os = /iPhone|iPad|iOS/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
    ? "Android"
    : /Mac OS/.test(ua)
    ? "macOS"
    : /Linux/.test(ua)
    ? "Linux"
    : "Windows";
  return { device, viewport, browser, os };
}

function createBaselineData(): StoredAnalytics {
  const now = Date.now();
  const ago = (mins: number) => new Date(now - mins * 60000).toISOString();
  const baseEvents: TelemetryEvent[] = [
    { id: "b-1", timestamp: ago(95), sessionId: "s-base-1", visitorId: "v-base-1", type: "pageview", path: "/", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Chrome", os: "Windows", isBaseline: true },
    { id: "b-2", timestamp: ago(94), sessionId: "s-base-1", visitorId: "v-base-1", type: "globe_country_click", path: "/", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Chrome", os: "Windows", label: "Palestine", isBaseline: true },
    { id: "b-3", timestamp: ago(93), sessionId: "s-base-1", visitorId: "v-base-1", type: "scroll_depth", path: "/", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Chrome", os: "Windows", value: 75, isBaseline: true },
    { id: "b-4", timestamp: ago(92), sessionId: "s-base-1", visitorId: "v-base-1", type: "dwell_time", path: "/", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Chrome", os: "Windows", value: 68, isBaseline: true },
    { id: "b-5", timestamp: ago(75), sessionId: "s-base-2", visitorId: "v-base-2", type: "pageview", path: "/map", locale: "ar", device: "Mobile", viewport: "390x844", browser: "Safari", os: "iOS", isBaseline: true },
    { id: "b-6", timestamp: ago(74), sessionId: "s-base-2", visitorId: "v-base-2", type: "globe_country_click", path: "/map", locale: "ar", device: "Mobile", viewport: "390x844", browser: "Safari", os: "iOS", label: "Ireland", isBaseline: true },
    { id: "b-7", timestamp: ago(73), sessionId: "s-base-2", visitorId: "v-base-2", type: "dwell_time", path: "/map", locale: "ar", device: "Mobile", viewport: "390x844", browser: "Safari", os: "iOS", value: 52, isBaseline: true },
    { id: "b-8", timestamp: ago(55), sessionId: "s-base-3", visitorId: "v-base-3", type: "pageview", path: "/declaration", locale: "fr", device: "Tablet", viewport: "820x1180", browser: "Safari", os: "iOS", isBaseline: true },
    { id: "b-9", timestamp: ago(54), sessionId: "s-base-3", visitorId: "v-base-3", type: "scroll_depth", path: "/declaration", locale: "fr", device: "Tablet", viewport: "820x1180", browser: "Safari", os: "iOS", value: 100, isBaseline: true },
    { id: "b-10", timestamp: ago(53), sessionId: "s-base-3", visitorId: "v-base-3", type: "dwell_time", path: "/declaration", locale: "fr", device: "Tablet", viewport: "820x1180", browser: "Safari", os: "iOS", value: 94, isBaseline: true },
    { id: "b-11", timestamp: ago(40), sessionId: "s-base-4", visitorId: "v-base-4", type: "pageview", path: "/latest", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Firefox", os: "Linux", isBaseline: true },
    { id: "b-12", timestamp: ago(38), sessionId: "s-base-4", visitorId: "v-base-4", type: "chatbot_query", path: "/latest", locale: "en", device: "Desktop", viewport: "1440x900", browser: "Firefox", os: "Linux", label: "How many states endorsed?", isBaseline: true },
    { id: "b-13", timestamp: ago(25), sessionId: "s-base-5", visitorId: "v-base-5", type: "pageview", path: "/take-action/parliamentarian", locale: "es", device: "Mobile", viewport: "390x844", browser: "Chrome", os: "Android", isBaseline: true },
    { id: "b-14", timestamp: ago(24), sessionId: "s-base-5", visitorId: "v-base-5", type: "globe_country_click", path: "/", locale: "es", device: "Mobile", viewport: "390x844", browser: "Chrome", os: "Android", label: "Ukraine", isBaseline: true },
    { id: "b-15", timestamp: ago(22), sessionId: "s-base-5", visitorId: "v-base-5", type: "dwell_time", path: "/take-action/parliamentarian", locale: "es", device: "Mobile", viewport: "390x844", browser: "Chrome", os: "Android", value: 47, isBaseline: true },
  ];
  return {
    optInAllCount: 5,
    optInEssentialCount: 1,
    events: baseEvents,
  };
}

function loadAnalytics(): StoredAnalytics {
  const defaults = createBaselineData();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(ANALYTICS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredAnalytics>;
    if (!Array.isArray(parsed.events)) return defaults;
    return {
      optInAllCount: parsed.optInAllCount ?? defaults.optInAllCount,
      optInEssentialCount: parsed.optInEssentialCount ?? defaults.optInEssentialCount,
      events: parsed.events,
    };
  } catch {
    return defaults;
  }
}

function getOrCreateCookieIds(): { visitorId: string; sessionId: string } {
  let vid = getCookie("inew_vid");
  if (!vid) {
    vid = `vid-${Math.random().toString(36).slice(2, 10)}`;
    setCookie("inew_vid", vid, 180);
  }
  let sid = getCookie("inew_sid");
  if (!sid) {
    sid = `sid-${Date.now().toString(36)}`;
    setCookie("inew_sid", sid, 1);
  }
  return { visitorId: vid, sessionId: sid };
}

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const { locale } = useI18n();

  const [consent, setConsent] = useState<CookieConsentLevel>(() => {
    if (typeof window === "undefined") return null;
    const c = getCookie("inew_consent");
    if (c === "all" || c === "essential") return c;
    try {
      const ls = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (ls === "all" || ls === "essential") return ls;
    } catch {
      // Ignore
    }
    return null;
  });

  const [store, setStore] = useState<StoredAnalytics>(loadAnalytics);
  const [activeCookies, setActiveCookies] = useState<ParsedCookieEntry[]>(() =>
    readAllSiteCookies()
  );

  const routeStartRef = useRef<{ path: string; startedAt: number }>({
    path: pathname,
    startedAt: Date.now(),
  });
  const scrollMilestonesRef = useRef<Set<25 | 50 | 75 | 100>>(new Set());

  const refreshCookies = useCallback(() => {
    setActiveCookies(readAllSiteCookies());
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore
    }
  }, [store]);

  // Sync essential locale cookie whenever locale changes
  useEffect(() => {
    if (consent !== null) {
      setCookie("inew_locale", locale, 180);
      refreshCookies();
    }
  }, [locale, consent, refreshCookies]);

  const setConsentLevel = useCallback(
    (level: "all" | "essential") => {
      setConsent(level);
      setCookie("inew_consent", level, 180);
      setCookie("inew_locale", locale, 180);
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, level);
      } catch {
        // Ignore
      }

      if (level === "all") {
        const { visitorId, sessionId } = getOrCreateCookieIds();
        const meta = detectDevice();
        const ev: TelemetryEvent = {
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          sessionId,
          visitorId,
          type: "pageview",
          path: pathname,
          locale,
          ...meta,
        };
        setStore((prev) => ({
          ...prev,
          optInAllCount: prev.optInAllCount + 1,
          events: [ev, ...prev.events].slice(0, 400),
        }));
      } else {
        deleteCookie("inew_vid");
        deleteCookie("inew_sid");
        setStore((prev) => ({
          ...prev,
          optInEssentialCount: prev.optInEssentialCount + 1,
        }));
      }
      refreshCookies();
    },
    [locale, pathname, refreshCookies]
  );

  const resetConsentChoice = useCallback(() => {
    deleteCookie("inew_consent");
    deleteCookie("inew_vid");
    deleteCookie("inew_sid");
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setConsent(null);
    refreshCookies();
  }, [refreshCookies]);

  const trackEvent = useCallback(
    (
      type: TelemetryEventType,
      opts?: { label?: string; value?: number; path?: string }
    ) => {
      if (consent !== "all") return;
      const { visitorId, sessionId } = getOrCreateCookieIds();
      const meta = detectDevice();
      const ev: TelemetryEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        sessionId,
        visitorId,
        type,
        path: opts?.path ?? pathname,
        locale,
        label: opts?.label,
        value: opts?.value,
        ...meta,
      };
      setStore((prev) => ({
        ...prev,
        events: [ev, ...prev.events].slice(0, 400),
      }));
      refreshCookies();
    },
    [consent, pathname, locale, refreshCookies]
  );

  // Automatic pageview & dwell duration tracking on route transitions (ONLY when consent === "all")
  useEffect(() => {
    if (consent !== "all") return;

    const prev = routeStartRef.current;
    if (prev.path !== pathname) {
      const elapsedSec = Math.max(1, Math.round((Date.now() - prev.startedAt) / 1000));
      if (elapsedSec <= 1800) {
        trackEvent("dwell_time", { path: prev.path, value: elapsedSec });
      }
    }

    routeStartRef.current = { path: pathname, startedAt: Date.now() };
    scrollMilestonesRef.current = new Set();
    trackEvent("pageview", { path: pathname });
  }, [pathname, consent]); // eslint-disable-line react-hooks/exhaustive-deps

  // High-precision scroll depth milestone tracker (25%, 50%, 75%, 100%)
  useEffect(() => {
    if (consent !== "all") return;
    let timer: number | null = null;
    const onScroll = () => {
      if (timer) return;
      timer = window.setTimeout(() => {
        timer = null;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.round((window.scrollY / maxScroll) * 100));
        const milestones: Array<25 | 50 | 75 | 100> = [25, 50, 75, 100];
        for (const m of milestones) {
          if (pct >= m && !scrollMilestonesRef.current.has(m)) {
            scrollMilestonesRef.current.add(m);
            trackEvent("scroll_depth", { path: pathname, value: m });
          }
        }
      }, 280);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [consent, pathname, trackEvent]);

  const clearTelemetry = useCallback(() => {
    setStore({
      optInAllCount: consent === "all" ? 1 : 0,
      optInEssentialCount: consent === "essential" ? 1 : 0,
      events: [],
    });
  }, [consent]);

  const summary = useMemo<AnalyticsSummary>(() => {
    const events = store.events;
    const sessions = new Set(events.map((e) => e.sessionId));
    const pageviews = events.filter((e) => e.type === "pageview");
    const dwells = events.filter((e) => e.type === "dwell_time" && typeof e.value === "number");
    const avgDwellSeconds =
      dwells.length > 0
        ? Math.round(dwells.reduce((s, e) => s + (e.value ?? 0), 0) / dwells.length)
        : 42;

    const totalConsentVotes = store.optInAllCount + store.optInEssentialCount;
    const optInRatePct =
      totalConsentVotes > 0
        ? Math.round((store.optInAllCount / totalConsentVotes) * 100)
        : 100;

    const deviceBreakdown: Record<DeviceCategory, number> = {
      Desktop: 0,
      Tablet: 0,
      Mobile: 0,
    };
    const seenSessionDevice = new Set<string>();
    for (const e of events) {
      if (!seenSessionDevice.has(e.sessionId)) {
        seenSessionDevice.add(e.sessionId);
        deviceBreakdown[e.device] = (deviceBreakdown[e.device] || 0) + 1;
      }
    }

    const scrollFunnel: Record<25 | 50 | 75 | 100, number> = {
      25: 0,
      50: 0,
      75: 0,
      100: 0,
    };
    const scrollHits = new Map<25 | 50 | 75 | 100, Set<string>>();
    ([25, 50, 75, 100] as const).forEach((m) => scrollHits.set(m, new Set()));
    for (const e of events) {
      if (e.type === "scroll_depth" && (e.value === 25 || e.value === 50 || e.value === 75 || e.value === 100)) {
        scrollHits.get(e.value)?.add(e.sessionId);
      }
    }
    ([25, 50, 75, 100] as const).forEach((m) => {
      scrollFunnel[m] = scrollHits.get(m)?.size ?? 0;
    });

    const routeMap = new Map<string, { views: number; dwellSum: number; dwellCount: number }>();
    for (const e of pageviews) {
      const cur = routeMap.get(e.path) ?? { views: 0, dwellSum: 0, dwellCount: 0 };
      cur.views++;
      routeMap.set(e.path, cur);
    }
    for (const e of dwells) {
      const cur = routeMap.get(e.path) ?? { views: 0, dwellSum: 0, dwellCount: 0 };
      cur.dwellSum += e.value ?? 0;
      cur.dwellCount++;
      routeMap.set(e.path, cur);
    }
    const topRoutes = Array.from(routeMap.entries())
      .map(([path, v]) => ({
        path,
        views: v.views,
        avgDwellSec: v.dwellCount > 0 ? Math.round(v.dwellSum / v.dwellCount) : 35,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 7);

    const countryMap = new Map<string, number>();
    for (const e of events) {
      if (e.type === "globe_country_click" && e.label) {
        countryMap.set(e.label, (countryMap.get(e.label) ?? 0) + 1);
      }
    }
    const topCountries = Array.from(countryMap.entries())
      .map(([country, clicks]) => ({ country, clicks }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 8);

    const localeMap = new Map<string, number>();
    for (const e of pageviews) {
      localeMap.set(e.locale, (localeMap.get(e.locale) ?? 0) + 1);
    }
    const localeBreakdown = Array.from(localeMap.entries())
      .map(([loc, count]) => ({ locale: loc, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalConsentedSessions: sessions.size,
      totalPageViews: pageviews.length,
      avgDwellSeconds,
      optInRatePct,
      deviceBreakdown,
      scrollFunnel,
      topRoutes,
      topCountries,
      localeBreakdown,
      recentEvents: events.slice(0, 50),
    };
  }, [store]);

  const exportAnalyticsCsv = useCallback(() => {
    const header = [
      "Timestamp",
      "Session_ID",
      "Visitor_ID",
      "Event_Type",
      "Path",
      "Locale",
      "Device",
      "Viewport",
      "Browser",
      "OS",
      "Label",
      "Value",
    ].join(",");
    const rows = store.events.map((e) =>
      [
        e.timestamp,
        e.sessionId,
        e.visitorId,
        e.type,
        e.path,
        e.locale,
        e.device,
        e.viewport,
        e.browser,
        e.os,
        `"${(e.label ?? "").replace(/"/g, '""')}"`,
        e.value ?? "",
      ].join(",")
    );
    const blob = new Blob(["\uFEFF" + [header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inew-cookie-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [store.events]);

  const value = useMemo<AnalyticsContextValue>(
    () => ({
      consent,
      setConsentLevel,
      resetConsentChoice,
      activeCookies,
      refreshCookies,
      summary,
      trackEvent,
      clearTelemetry,
      exportAnalyticsCsv,
    }),
    [
      consent,
      setConsentLevel,
      resetConsentChoice,
      activeCookies,
      refreshCookies,
      summary,
      trackEvent,
      clearTelemetry,
      exportAnalyticsCsv,
    ]
  );

  return (
    <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>
  );
}

export function useAnalytics(): AnalyticsContextValue {
  const ctx = useContext(AnalyticsContext);
  if (!ctx) {
    throw new Error("useAnalytics must be used within an AnalyticsProvider");
  }
  return ctx;
}
