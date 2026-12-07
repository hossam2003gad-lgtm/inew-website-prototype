import { useState } from "react";
import {
  Activity,
  Clock,
  Cookie,
  Download,
  Eye,
  Globe2,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import { useAnalytics, type TelemetryEventType } from "../../context/AnalyticsContext";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import { KpiCard } from "../../components/ui/KpiCard";
import { formatDateTime } from "../../utils/date";
import { PortalHero, RestrictedNotice } from "./portalShared";

export default function VisitorAnalyticsPage() {
  const { can } = useAuth();
  const {
    consent,
    setConsentLevel,
    activeCookies,
    summary,
    clearTelemetry,
    exportAnalyticsCsv,
  } = useAnalytics();
  const { locale, isRtl } = useI18n();

  const canViewAnalytics = can("view_analytics");
  const [eventFilter, setEventFilter] = useState<"all" | TelemetryEventType>("all");

  const filteredEvents =
    eventFilter === "all"
      ? summary.recentEvents
      : summary.recentEvents.filter((e) => e.type === eventFilter);

  const totalDevices = Math.max(
    1,
    summary.deviceBreakdown.Desktop +
      summary.deviceBreakdown.Tablet +
      summary.deviceBreakdown.Mobile
  );
  const maxRouteViews = Math.max(1, ...summary.topRoutes.map((r) => r.views));
  const maxCountryClicks = Math.max(1, ...summary.topCountries.map((c) => c.clicks));
  const maxScrollSessions = Math.max(1, summary.scrollFunnel[25]);

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="GDPR Consent-Gated Telemetry"
        title={isRtl ? "مراقبة الزوار وتحليلات الكوكيز" : "Cookie Visitor Analytics"}
        subtitle={
          isRtl
            ? "رصد عالي الدقة للجلسات، مدة البقاء، عمق التمرير، الأجهزة، ونقرات الدول على الكرة الأرضية فقط بعد موافقة الزائر."
            : "High-precision first-party analytics tracking consented sessions, dwell time, scroll depth milestones, device classes, and 3D Globe country interactions."
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!canViewAnalytics}
              onClick={exportAnalyticsCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A] disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Telemetry CSV</span>
            </button>
            <button
              type="button"
              disabled={!canViewAnalytics}
              onClick={clearTelemetry}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-45"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Events</span>
            </button>
          </div>
        }
      />

      {!canViewAnalytics ? (
        <RestrictedNotice
          requiredRoles="Super Admin, Editorial Lead, Monitor Researcher"
          message="Visitor analytics and telemetry logs require view_analytics capability."
        />
      ) : (
        <>
          {/* 4 Headline Telemetry KPIs */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Consented Sessions"
              value={summary.totalConsentedSessions}
              badge={`${summary.optInRatePct}% Opt-In`}
              sublabel="Tracked under inew_vid / inew_sid cookies"
              accent="sky"
              icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label="Recorded Page Views"
              value={summary.totalPageViews}
              sublabel={`${summary.topRoutes.length} active routes monitored`}
              accent="emerald"
              icon={<Eye className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label="Avg. Page Dwell Time"
              value={`${summary.avgDwellSeconds}s`}
              sublabel="Measured accurately across route switches"
              accent="yellow"
              icon={<Clock className="h-5 w-5" aria-hidden="true" />}
            />
            <KpiCard
              label="Top Globe Country"
              value={summary.topCountries[0]?.country ?? "Ireland"}
              badge={`${summary.topCountries[0]?.clicks ?? 0} clicks`}
              sublabel="Most inspected state on 3D Globe"
              accent="red"
              icon={<Globe2 className="h-5 w-5" aria-hidden="true" />}
            />
          </section>

          {/* Live Browser Cookie & Consent Inspector */}
          <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
              <div className="flex items-center gap-2">
                <Cookie className="h-5 w-5 text-[#D97706]" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                    Live Browser Cookie &amp; Consent State
                  </h2>
                  <p className="text-xs text-[#4B5358]">
                    Current browser consent:{" "}
                    <strong className="text-[#1C2124]">
                      {consent === "all"
                        ? "All Analytics Cookies Enabled"
                        : consent === "essential"
                        ? "Essential Only (Analytics Paused)"
                        : "Not Yet Decided"}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConsentLevel("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border ${
                    consent === "all"
                      ? "border-[#15803D] bg-[#15803D] text-white"
                      : "border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124]"
                  }`}
                >
                  Enable Analytics Cookies
                </button>
                <button
                  type="button"
                  onClick={() => setConsentLevel("essential")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold border ${
                    consent === "essential"
                      ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                      : "border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124]"
                  }`}
                >
                  Switch to Essential Only
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {activeCookies.length === 0 ? (
                <div className="sm:col-span-2 lg:col-span-4 rounded-xl bg-[#FAF8F4] p-3 text-xs text-[#4B5358]">
                  No cookies currently stored in this browser (Essential-only or pre-consent state).
                </div>
              ) : (
                activeCookies.map((ck) => (
                  <div
                    key={ck.name}
                    className="rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3 text-xs"
                  >
                    <div className="font-mono font-bold text-[#0369A1]" dir="ltr">
                      {ck.name}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#1C2124] truncate" dir="ltr">
                      {ck.value}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 3-Column Analytics Breakdown */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Device Class Breakdown */}
            <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Device Breakdown
              </h2>
              <div className="space-y-3">
                {[
                  { label: "Desktop", count: summary.deviceBreakdown.Desktop, icon: Monitor, color: "#0369A1" },
                  { label: "Tablet", count: summary.deviceBreakdown.Tablet, icon: Tablet, color: "#D97706" },
                  { label: "Mobile", count: summary.deviceBreakdown.Mobile, icon: Smartphone, color: "#15803D" },
                ].map((d) => {
                  const pct = Math.round((d.count / totalDevices) * 100);
                  const Icon = d.icon;
                  return (
                    <div key={d.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-[#1C2124]">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="h-4 w-4 text-[#4B5358]" aria-hidden="true" />
                          <span>{d.label}</span>
                        </span>
                        <span className="tabular-nums">
                          {d.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F3EFE6] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.max(4, pct)}%`, backgroundColor: d.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#1C2124]/10 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5358]">
                  Scroll Depth Funnel
                </h3>
                {([25, 50, 75, 100] as const).map((milestone) => {
                  const count = summary.scrollFunnel[milestone];
                  const pct = Math.round((count / maxScrollSessions) * 100);
                  return (
                    <div key={milestone} className="flex items-center gap-2 text-xs">
                      <span className="w-10 font-bold tabular-nums text-[#1C2124]">
                        {milestone}%
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-[#F3EFE6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1C2124]"
                          style={{ width: `${Math.max(5, pct)}%` }}
                        />
                      </div>
                      <span className="w-12 text-end tabular-nums text-[#4B5358]">
                        {count} sess
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Top Pages & Dwell Time */}
            <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-3">
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Top Routes &amp; Dwell Time
              </h2>
              <div className="space-y-2.5">
                {summary.topRoutes.map((r) => {
                  const pct = Math.round((r.views / maxRouteViews) * 100);
                  return (
                    <div key={r.path} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <code className="font-mono font-bold text-[#0369A1]" dir="ltr">
                          {r.path}
                        </code>
                        <span className="font-semibold text-[#4B5358] tabular-nums">
                          {r.views} views · {r.avgDwellSec}s avg
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F3EFE6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0369A1]"
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Top Inspected Globe Countries & Locales */}
            <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Top 3D Globe Countries
              </h2>
              <div className="space-y-2.5">
                {summary.topCountries.length === 0 ? (
                  <p className="text-xs text-[#4B5358]">No country clicks recorded yet.</p>
                ) : (
                  summary.topCountries.map((c) => {
                    const pct = Math.round((c.clicks / maxCountryClicks) * 100);
                    return (
                      <div key={c.country} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-[#1C2124]">
                          <span>{c.country}</span>
                          <span className="tabular-nums text-[#0369A1]">{c.clicks} clicks</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F3EFE6] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#FFD357]"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-3 border-t border-[#1C2124]/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5358] mb-2">
                  Active Locales
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {summary.localeBreakdown.map((l) => (
                    <span
                      key={l.locale}
                      className="rounded-full border border-[#1C2124]/12 bg-[#FAF8F4] px-2.5 py-1 text-xs font-bold text-[#1C2124] tabular-nums"
                    >
                      {l.locale.toUpperCase()} · {l.count}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Real-Time Telemetry Event Log */}
          <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  Live Consented Visitor Telemetry Stream
                </h2>
              </div>
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value as "all" | TelemetryEventType)}
                className="min-h-[38px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-1 text-xs font-bold text-[#1C2124]"
              >
                <option value="all">All Event Types</option>
                <option value="pageview">Page Views</option>
                <option value="globe_country_click">Globe Country Clicks</option>
                <option value="scroll_depth">Scroll Depth Milestones</option>
                <option value="dwell_time">Dwell Duration</option>
                <option value="chatbot_query">AI Chatbot Queries</option>
                <option value="globe_export">CSV / SVG Exports</option>
              </select>
            </div>

            <div className="overflow-x-auto max-h-96 rounded-xl border border-[#1C2124]/10">
              <table className="w-full text-start border-collapse text-xs">
                <thead className="sticky top-0 bg-[#1C2124] text-white">
                  <tr>
                    <th className="p-2.5 text-start">Time</th>
                    <th className="p-2.5 text-start">Event</th>
                    <th className="p-2.5 text-start">Route / Target</th>
                    <th className="p-2.5 text-start">Device &amp; OS</th>
                    <th className="p-2.5 text-start">Visitor Cookie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C2124]/10">
                  {filteredEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#FAF8F4]">
                      <td className="p-2.5 tabular-nums text-[#4B5358] whitespace-nowrap">
                        {formatDateTime(ev.timestamp, locale)}
                      </td>
                      <td className="p-2.5">
                        <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2 py-0.5 font-bold text-[#1C2124]">
                          {ev.type}
                        </span>
                      </td>
                      <td className="p-2.5 font-semibold text-[#1C2124]">
                        <code dir="ltr">{ev.path}</code>
                        {ev.label ? ` · ${ev.label}` : ""}
                        {ev.value !== undefined ? ` (${ev.value})` : ""}
                      </td>
                      <td className="p-2.5 text-[#4B5358]">
                        {ev.device} ({ev.viewport}) · {ev.browser}/{ev.os}
                      </td>
                      <td className="p-2.5 font-mono text-[11px] text-[#0369A1]" dir="ltr">
                        {ev.visitorId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
