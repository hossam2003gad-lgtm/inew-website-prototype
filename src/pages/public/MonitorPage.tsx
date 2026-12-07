import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe2,
  ShieldAlert,
} from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { formatDateTime } from "../../utils/date";
import { usePageOverride } from "../../utils/pageOverrides";
import { KpiCard } from "../../components/ui";

export function MonitorPage() {
  const { cmsState, endorsedCountriesCount, totalStatesCount } = useCms();
  const { locale, pack } = useI18n();
  const { navigate } = useRouter();
  const pageOverride = usePageOverride("/monitor");

  const monitor = cmsState.monitorFigures;

  const products = [
    {
      title: "Civilian Harm Dashboard",
      badge: "ACLED & Insecurity Insight",
      desc: "Interactive global casualty & infrastructure incident dataset filterable by country, date range, weapon type, and sector.",
      url: "https://explosiveweaponsmonitor.org/global-figures/",
      icon: <BarChart3 className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "State Positions Tracker",
      badge: `${totalStatesCount} States`,
      desc: "Up-to-date profiles of national statements, endorsements, and UN voting/policy stances on explosive weapons in populated areas.",
      url: "https://explosiveweaponsmonitor.org/state-positions/",
      icon: <Globe2 className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Implementation Tracker",
      badge: "Annual State Survey",
      desc: "Tracks how endorsing states are translating the Dublin Political Declaration into military directives, harm tracking, and victim support.",
      url: "https://explosiveweaponsmonitor.org/our-research/",
      icon: <CheckCircle2 className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Fragments Quarterly",
      badge: "Vol. 4 Issue 1 (Oct 2026)",
      desc: "Peer-informed quarterly publication covering blast injury paediatrics, energy grid harm, and Arms Trade Treaty obligations.",
      url: "https://explosiveweaponsmonitor.org/fragments/",
      icon: <BookOpen className="h-5 w-5" aria-hidden="true" />,
    },
    {
      title: "Bulletins & Annual Reports",
      badge: "Q2 2026 Live",
      desc: "Quarterly civilian harm bulletins and comprehensive annual reports tracking 65+ countries and territories.",
      url: "https://explosiveweaponsmonitor.org/bulletins/bulletin-quarter-2-2026/",
      icon: <FileText className="h-5 w-5" aria-hidden="true" />,
    },
  ];

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {pageOverride?.noticeBanner && (
          <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
            {pageOverride.noticeBanner}
          </div>
        )}
        {/* Header */}
        <header className="rounded-3xl bg-[#1C2124] p-7 sm:p-10 text-white">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#FFD357]">
                {pageOverride?.kicker || pack.monitor.kicker}
              </p>
              <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-white">
                {pageOverride?.heading || pack.monitor.heading}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                {pageOverride?.intro || pack.monitor.desc}
              </p>
              <p className="mt-3 text-xs text-[#FFD357] font-medium">
                {pack.monitor.canonicalNote} · {pack.monitor.lastSyncedLabel}:{" "}
                {formatDateTime(monitor.lastSyncedAt, locale)}
              </p>
            </div>
            <a
              href="https://explosiveweaponsmonitor.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[#FFD357] px-5 py-2.5 text-sm font-bold text-[#1C2124] hover:bg-[#F4C138]"
            >
              <span>{pack.monitor.openMonitorBtn}</span>
              <ExternalLink className="h-4 w-4 rtl-flip" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Live Synced KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label={pack.hero.kpiCivilians}
            value={monitor.civilianCasualtiesStr}
            sublabel={`${monitor.incidentsCount.toLocaleString()} incidents · ${monitor.injuriesRangeStr}`}
            accent="red"
            icon={<ShieldAlert className="h-5 w-5" aria-hidden="true" />}
          />
          <KpiCard
            label={pack.hero.kpiCountries}
            value={monitor.harmCountriesCount}
            sublabel={monitor.periodLabel}
            accent="yellow"
            icon={<Activity className="h-5 w-5" aria-hidden="true" />}
          />
          <KpiCard
            label={pack.hero.kpiEndorsed}
            value={`${endorsedCountriesCount} / ${totalStatesCount}`}
            sublabel="UNODA Political Declaration"
            accent="sky"
            icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            onClick={() => navigate("/map")}
          />
          <KpiCard
            label={pack.hero.kpiInfrastructure}
            value={monitor.infrastructureIncidentsCount.toLocaleString()}
            sublabel="482 food · 454 health · 308 education (Q2 2026)"
            accent="emerald"
            icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
          />
        </div>

        {/* Monitor Products Grid */}
        <section aria-labelledby="monitor-products-heading">
          <h2
            id="monitor-products-heading"
            className="font-editorial text-3xl font-bold text-[#1C2124] mb-6"
          >
            {pack.monitor.productsHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <a
                key={p.title}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-6 card-elevate"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]">
                      {p.icon}
                    </div>
                    <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-bold text-[#075985]">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-editorial text-xl font-bold text-[#1C2124] group-hover:text-[#0369A1]">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4B5358] leading-relaxed">
                    {p.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0369A1]">
                  <span>explosiveweaponsmonitor.org</span>
                  <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                </div>
              </a>
            ))}

            {/* Cross-link to INEW Publications Archive */}
            <button
              type="button"
              onClick={() => navigate("/publications")}
              className="group flex flex-col justify-between rounded-2xl border border-[#1C2124] bg-[#FFD357] p-6 text-start text-[#1C2124] hover:bg-[#F4C138] transition-colors"
            >
              <div>
                <h3 className="font-editorial text-xl font-bold">
                  {pack.publications.heading}
                </h3>
                <p className="mt-2 text-sm text-[#1C2124]/90 leading-relaxed">
                  {pack.publications.desc}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold">
                <span>{pack.common.viewAll}</span>
                <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
              </div>
            </button>
          </div>
        </section>

        {/* Methodology & Data Partners */}
        <section
          aria-labelledby="monitor-methodology-heading"
          className="rounded-2xl border border-[#1C2124]/15 bg-white p-6 sm:p-8"
        >
          <h2
            id="monitor-methodology-heading"
            className="font-editorial text-2xl font-bold text-[#1C2124]"
          >
            {pack.monitor.methodologyHeading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#2C3236] leading-relaxed max-w-4xl">
            {pack.monitor.methodologyBody}
          </p>
          <div className="mt-5 pt-4 border-t border-[#1C2124]/10 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#4B5358]">
              {pack.monitor.dataPartnersLabel}:
            </span>
            {[
              "ACLED",
              "Insecurity Insight",
              "Action on Armed Violence (AOAV)",
              "UNODA",
              "Article 36",
            ].map((partner) => (
              <span
                key={partner}
                className="rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1 font-semibold text-[#1C2124]"
              >
                {partner}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
