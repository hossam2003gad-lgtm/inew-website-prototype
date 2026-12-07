import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  MapPin,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { HISTORY_TIMELINE } from "../../data/countries";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import type { SiteSectionKey } from "../../types/cms";
import { formatDisplayDate } from "../../utils/date";
import { WorldMapSection } from "../../components/interactive/WorldMapSection";
import { RevealOnScroll, StaggerGroup, StaggerItem } from "../../components/motion/MotionPrimitives";
import { GlossaryRichText, KpiCard } from "../../components/ui";
import { motion, useReducedMotion } from "framer-motion";

export function HomePage() {
  const {
    cmsState,
    endorsedCountriesCount,
    totalStatesCount,
    publishedLatest,
    publishedSocialPosts,
    publishedMembers,
  } = useCms();
  const { locale, pack, resolveText } = useI18n();
  const { navigate } = useRouter();
  const prefersReduced = useReducedMotion();

  const [lookupInput, setLookupInput] = useState("");
  const [selectedIso, setSelectedIso] = useState<string>("372"); // Ireland default

  const selectedCountry = useMemo(
    () =>
      cmsState.countries.find((c) => c.isoNumeric === selectedIso) ??
      cmsState.countries[0],
    [cmsState.countries, selectedIso]
  );

  const suggestions = useMemo(() => {
    const q = lookupInput.trim().toLowerCase();
    if (!q) return [];
    return cmsState.countries
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.atlasNames?.some((a) => a.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [cmsState.countries, lookupInput]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim().toLowerCase();
    if (!q) return;
    const match =
      cmsState.countries.find((c) => c.name.toLowerCase() === q) ??
      suggestions[0];
    if (match) {
      setSelectedIso(match.isoNumeric);
      setLookupInput(match.name);
    }
  };

  const orderedSections = [...cmsState.siteSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const monitor = cmsState.monitorFigures;
  const hero = cmsState.heroConfig;
  const announcement = cmsState.announcementBanner;

  const latestLead = publishedLatest.slice(0, 4);
  const socialLead = publishedSocialPosts.slice(0, 4);
  const memberPreview = [
    ...publishedMembers.filter((m) => m.steeringCommittee),
    ...publishedMembers.filter((m) => !m.steeringCommittee),
  ].slice(0, 12);

  const renderSection = (key: SiteSectionKey) => {
    switch (key) {
      case "announcement": {
        if (!announcement.enabled) return null;
        return (
          <div
            key={key}
            className="border-b border-[#1C2124]/15 bg-[#FFD357] text-[#1C2124]"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#1C2124] px-2.5 py-0.5 text-[11px] font-bold text-[#FFD357]">
                  {resolveText(announcement.badge)}
                </span>
                <span className="font-medium text-[#1C2124]">
                  {resolveText(announcement.text)}
                </span>
              </div>
              <a
                href={announcement.linkTo}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(announcement.linkTo);
                }}
                className="inline-flex items-center gap-1 font-bold text-[#1C2124] underline underline-offset-2 hover:text-[#0369A1]"
              >
                <span>{resolveText(announcement.linkLabel)}</span>
                <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
              </a>
            </div>
          </div>
        );
      }

      case "hero":
        return (
          <section
            key={key}
            aria-labelledby="hero-headline"
            className="relative overflow-hidden bg-[#FAF8F4] py-12 sm:py-16 lg:py-20"
          >
            {/* Subtle starburst geometric watermark inspired by INEW identity */}
            <motion.svg
              viewBox="0 0 240 240"
              aria-hidden="true"
              animate={prefersReduced ? undefined : { rotate: 360 }}
              transition={{ duration: 96, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute -end-16 -top-12 h-72 w-72 text-[#FFD357]/35"
              fill="none"
            >
              <g stroke="currentColor" strokeWidth="7" strokeLinecap="round">
                <line x1="120" y1="16" x2="120" y2="70" />
                <line x1="120" y1="170" x2="120" y2="224" />
                <line x1="16" y1="120" x2="70" y2="120" />
                <line x1="170" y1="120" x2="224" y2="120" />
                <line x1="46" y1="46" x2="84" y2="84" />
                <line x1="156" y1="156" x2="194" y2="194" />
                <line x1="194" y1="46" x2="156" y2="84" />
                <line x1="84" y1="156" x2="46" y2="194" />
              </g>
            </motion.svg>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                {/* Editorial Opening */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#1C2124]/15 bg-[#FFF6DC] px-3.5 py-1 text-xs font-bold text-[#1C2124]">
                    <span className="h-2 w-2 rounded-full bg-[#0369A1]" aria-hidden="true" />
                    <span>{pack.hero.badge}</span>
                  </div>

                  <h1
                    id="hero-headline"
                    className="font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#1C2124] leading-[1.12]"
                  >
                    {resolveText(hero.headline, pack.hero.headline)}
                  </h1>

                  <p className="max-w-2xl text-base sm:text-lg text-[#2C3236] leading-relaxed">
                    <GlossaryRichText
                      text={resolveText(hero.subtitle, pack.hero.subtitle)}
                      glossary={cmsState.glossary}
                      locale={locale}
                      tooltipPrefix={pack.common.glossaryTooltipPrefix}
                    />
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(hero.primaryCtaTo || "/map")}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1C2124] px-6 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] shadow-xs transition-all active:scale-95"
                    >
                      <Globe2 className="h-4 w-4" aria-hidden="true" />
                      <span>{resolveText(hero.primaryCtaLabel, pack.hero.ctaMap)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/issue")}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#1C2124]/15 bg-white px-6 py-2.5 text-sm font-bold text-[#1C2124] hover:bg-[#FFF6DC] transition-all active:scale-95"
                    >
                      <BookOpen className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                      <span>{pack.hero.ctaIssue}</span>
                    </button>
                  </div>

                  {/* Clean Spotlight Strip */}
                  <div className="rounded-[28px] border border-[#1C2124]/12 bg-white p-5 sm:p-6 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                          {resolveText(hero.spotlightTitle)}
                        </div>
                        <p className="mt-1 text-sm text-[#2C3236] leading-relaxed">
                          {resolveText(hero.spotlightBody)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate("/conferences")}
                        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <span>{pack.common.learnMore}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Instant 193-State Country Lookup Panel */}
                <div className="lg:col-span-5 rounded-[28px] border border-[#1C2124]/12 bg-white p-6 sm:p-7 shadow-soft">
                  <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                    {pack.hero.lookupKicker}
                  </div>
                  <h2 className="mt-1 font-editorial text-2xl font-bold text-[#1C2124]">
                    {pack.hero.lookupTitle}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#4B5358]">
                    {pack.hero.lookupDesc}
                  </p>

                  <form onSubmit={handleLookupSubmit} className="mt-4 space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <label htmlFor="hero-country-lookup" className="sr-only">
                          {pack.hero.lookupPlaceholder}
                        </label>
                        <Search
                          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5358]"
                          aria-hidden="true"
                        />
                        <input
                          id="hero-country-lookup"
                          type="text"
                          value={lookupInput}
                          onChange={(e) => setLookupInput(e.target.value)}
                          placeholder={pack.hero.lookupPlaceholder}
                          className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] ps-9 pe-3 py-2 text-sm text-[#1C2124] placeholder:text-[#4B5358] focus:bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="min-h-[44px] shrink-0 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
                      >
                        {pack.hero.lookupBtn}
                      </button>
                    </div>

                    {suggestions.length > 0 &&
                      lookupInput.trim().toLowerCase() !==
                        selectedCountry.name.toLowerCase() && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {suggestions.map((c) => (
                            <button
                              key={c.isoNumeric}
                              type="button"
                              onClick={() => {
                                setSelectedIso(c.isoNumeric);
                                setLookupInput(c.name);
                              }}
                              className="rounded-lg border border-[#1C2124]/15 bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      )}
                  </form>

                  {/* Quick Example Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["Ireland", "Norway", "Ukraine", "Palestine", "United States", "Brazil"].map(
                      (quickName) => {
                        const rec = cmsState.countries.find((c) => c.name === quickName);
                        if (!rec) return null;
                        const active = rec.isoNumeric === selectedCountry.isoNumeric;
                        return (
                          <button
                            key={rec.isoNumeric}
                            type="button"
                            onClick={() => {
                              setSelectedIso(rec.isoNumeric);
                              setLookupInput(rec.name);
                            }}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                              active
                                ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                                : "border-[#1C2124]/12 bg-[#FAF8F4] text-[#2C3236] hover:bg-[#FFF6DC]"
                            }`}
                          >
                            {rec.name}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Lookup Result Card */}
                  <div className="mt-4 rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-editorial text-xl font-bold text-[#1C2124]">
                        {selectedCountry.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          selectedCountry.endorsed
                            ? "bg-[#E0F2FE] text-[#075985]"
                            : "bg-[#E4DFD4] text-[#1C2124]"
                        }`}
                      >
                        {selectedCountry.endorsed
                          ? `${pack.hero.endorsedBadge} (${selectedCountry.endorsedDate || "2022-11"})`
                          : pack.hero.notEndorsedBadge}
                      </span>
                    </div>

                    <p className="text-xs text-[#2C3236] leading-relaxed">
                      {selectedCountry.implementationNote}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-white p-2.5 border border-[#1C2124]/10">
                        <div className="text-[11px] text-[#4B5358] font-semibold">
                          {pack.hero.implStepsLabel}
                        </div>
                        <div className="mt-0.5 font-bold text-[#1C2124]">
                          {selectedCountry.implementationSteps
                            ? pack.hero.implYes
                            : pack.hero.implPending}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-2.5 border border-[#1C2124]/10">
                        <div className="text-[11px] text-[#4B5358] font-semibold">
                          {pack.hero.harmLabel}
                        </div>
                        <div
                          className={`mt-0.5 font-bold ${
                            selectedCountry.harmRecorded
                              ? "text-[#B91C1C]"
                              : "text-[#1C2124]"
                          }`}
                        >
                          {selectedCountry.harmRecorded
                            ? pack.hero.harmRecorded
                            : pack.hero.harmNone}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[#4B5358]">
                      <strong className="text-[#1C2124]">
                        {pack.hero.membersActiveLabel}:
                      </strong>{" "}
                      {selectedCountry.membersActive.length > 0
                        ? selectedCountry.membersActive.join(", ")
                        : pack.hero.noMembersListed}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/map?country=${encodeURIComponent(selectedCountry.name)}`
                          )
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{pack.hero.viewOnMap}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/take-action/parliamentarian?country=${encodeURIComponent(
                              selectedCountry.name
                            )}`
                          )
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <span>{pack.hero.takeActionCountry}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "monitor_kpis":
        return (
          <section
            key={key}
            aria-label={pack.hero.kpiHeader}
            className="border-t border-[#1C2124]/10 bg-white py-10"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                    {pack.hero.kpiHeader}
                  </div>
                  <p className="text-xs text-[#4B5358] mt-0.5">
                    {monitor.periodLabel} · {pack.hero.kpiSync}:{" "}
                    {formatDisplayDate(monitor.lastSyncedAt.slice(0, 10), locale)}
                  </p>
                </div>
                <a
                  href={monitor.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0369A1] hover:underline"
                >
                  <span>{monitor.sourceName}</span>
                  <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                </a>
              </div>

              <RevealOnScroll>
                <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StaggerItem>
                    <KpiCard
                      label={pack.hero.kpiCivilians}
                      value={monitor.civilianCasualtiesStr}
                      sublabel={`${monitor.incidentsCount.toLocaleString()} incidents · ${monitor.injuriesRangeStr}`}
                      accent="red"
                      icon={<ShieldAlert className="h-5 w-5" aria-hidden="true" />}
                      onClick={() => navigate("/monitor")}
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <KpiCard
                      label={pack.hero.kpiCountries}
                      value={monitor.harmCountriesCount}
                      sublabel={monitor.periodLabel}
                      accent="yellow"
                      icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
                      onClick={() => navigate("/map")}
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <KpiCard
                      label={pack.hero.kpiEndorsed}
                      value={`${endorsedCountriesCount} / ${totalStatesCount}`}
                      sublabel="UNODA Political Declaration"
                      accent="sky"
                      icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
                      onClick={() => navigate("/declaration")}
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <KpiCard
                      label={pack.hero.kpiInfrastructure}
                      value={monitor.infrastructureIncidentsCount.toLocaleString()}
                      sublabel="Healthcare, water, food & education (Q2 2026)"
                      accent="emerald"
                      icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
                      onClick={() => navigate("/issue#city-explainer")}
                    />
                  </StaggerItem>
                </StaggerGroup>
              </RevealOnScroll>
            </div>
          </section>
        );

      case "world_map":
        return <WorldMapSection key={key} />;

      case "ewm_hub":
        return (
          <section
            key={key}
            aria-labelledby="home-ewm-heading"
            className="border-t border-[#1C2124]/10 bg-[#1C2124] py-14 text-white"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#FFD357]">
                    {pack.monitor.kicker}
                  </p>
                  <h2
                    id="home-ewm-heading"
                    className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-white"
                  >
                    {pack.monitor.heading}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                    {pack.monitor.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/monitor")}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#FFD357] px-5 py-2.5 text-sm font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
                >
                  <span>{pack.monitor.openMonitorBtn}</span>
                  <ArrowUpRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: "Civilian Harm Dashboard",
                    desc: "Filter global ACLED & Insecurity Insight incidents by date, country, and infrastructure.",
                    url: "https://explosiveweaponsmonitor.org/global-figures/",
                  },
                  {
                    title: "State Positions Tracker",
                    desc: "National policies, statements, and focal points across 193 states.",
                    url: "https://explosiveweaponsmonitor.org/state-positions/",
                  },
                  {
                    title: "Implementation Tracker",
                    desc: "Annual state survey measuring military policy, victim assistance, and clearance progress.",
                    url: "https://explosiveweaponsmonitor.org/our-research/",
                  },
                  {
                    title: "Fragments Quarterly",
                    desc: "In-depth research essays on urban reverberating effects and humanitarian law.",
                    url: "https://explosiveweaponsmonitor.org/fragments/",
                  },
                ].map((card) => (
                  <a
                    key={card.title}
                    href={card.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-5 hover:border-[#FFD357] hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-white group-hover:text-[#FFD357]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#D1D5DB] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FFD357]">
                      <span>explosiveweaponsmonitor.org</span>
                      <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        );

      case "latest_social":
        return (
          <section
            key={key}
            aria-labelledby="home-latest-heading"
            className="border-t border-[#1C2124]/10 bg-[#FAF8F4] py-14"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                    {pack.latest.kicker}
                  </p>
                  <h2
                    id="home-latest-heading"
                    className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
                  >
                    {pack.latest.heading}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/latest")}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-white px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                >
                  <span>{pack.common.viewAll}</span>
                  <ArrowUpRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
                </button>
              </div>

              {/* Latest Unified Stream Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {latestLead.map((item) => {
                  const isInternal = item.url.startsWith("/");
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-5 card-elevate"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 font-bold text-[#1C2124]">
                            {item.kind}
                          </span>
                          <span className="text-[#4B5358] tabular-nums">
                            {formatDisplayDate(item.isoDate, locale)}
                          </span>
                        </div>
                        <h3 className="mt-3 font-editorial text-lg font-bold text-[#1C2124] leading-snug">
                          {item.localizedTitle?.[locale] ?? item.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-xs text-[#4B5358] leading-relaxed">
                          {item.localizedSummary?.[locale] ?? item.summary}
                        </p>
                      </div>
                      <a
                        href={item.url}
                        target={isInternal ? undefined : "_blank"}
                        rel={isInternal ? undefined : "noopener noreferrer"}
                        onClick={(e) => {
                          if (isInternal) {
                            e.preventDefault();
                            navigate(item.url);
                          }
                        }}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0369A1] hover:underline"
                      >
                        <span>{item.source}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>

              {/* Verified Bluesky Social Highlights (SHAT 1+3 Orphan-Free Split) */}
              {socialLead.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-xl font-bold text-[#1C2124]">
                      {pack.latest.socialHeading}
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigate("/latest#social")}
                      className="text-xs font-bold text-[#0369A1] hover:underline"
                    >
                      {pack.common.viewAll}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Lead Post */}
                    <article className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-5 text-white">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-full bg-[#FFD357] px-2.5 py-0.5 font-bold text-[#1C2124]">
                            {socialLead[0].platform} · {socialLead[0].organization}
                          </span>
                          <span className="text-[#D1D5DB] tabular-nums">
                            {formatDisplayDate(socialLead[0].isoDate, locale)}
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-[#FAF8F4] leading-relaxed">
                          {socialLead[0].translatedText?.[locale] ?? socialLead[0].text}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                        <bdi dir="ltr" className="text-[#FFD357] font-semibold">
                          {socialLead[0].handle}
                        </bdi>
                        <a
                          href={socialLead[0].sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-white hover:text-[#FFD357]"
                        >
                          <span>{pack.latest.readSource}</span>
                          <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                        </a>
                      </div>
                    </article>

                    {/* 3 Secondary Posts */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {socialLead.slice(1, 4).map((post) => (
                        <article
                          key={post.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#0369A1]">
                              <span>{post.platform}</span>
                              <span className="text-[#4B5358] font-normal tabular-nums">
                                {formatDisplayDate(post.isoDate, locale)}
                              </span>
                            </div>
                            <p className="mt-2 line-clamp-4 text-xs text-[#2C3236] leading-relaxed">
                              {post.translatedText?.[locale] ?? post.text}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-1 pt-2 border-t border-[#1C2124]/10 text-[11px]">
                            <bdi dir="ltr" className="truncate font-semibold text-[#4B5358]">
                              {post.handle}
                            </bdi>
                            <a
                              href={post.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 font-bold text-[#0369A1] hover:underline"
                            >
                              <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                              <span className="sr-only">{pack.latest.readSource}</span>
                            </a>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case "making_difference":
        return (
          <section
            key={key}
            aria-labelledby="home-diff-heading"
            className="border-t border-[#1C2124]/10 bg-white py-14"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                  {pack.about.impactKicker}
                </p>
                <h2
                  id="home-diff-heading"
                  className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
                >
                  {pack.about.impactHeading}
                </h2>
              </div>

              {/* 3 Impact Statements: 2011 / 92 / Now */}
              <RevealOnScroll>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                  <div className="rounded-[28px] border border-[#1C2124]/10 bg-[#FAF8F4] p-7 card-elevate">
                    <div className="font-editorial text-4xl font-extrabold text-[#1C2124] tabular-nums">
                      2011
                    </div>
                    <h3 className="mt-2 font-bold text-base text-[#1C2124]">
                      {pack.about.impact2011Title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4B5358] leading-relaxed">
                      {pack.about.impact2011Body}
                    </p>
                  </div>
                  <div className="rounded-[28px] border border-[#FFD357] bg-[#FFF6DC] p-7 card-elevate">
                    <div className="font-editorial text-4xl font-extrabold text-[#1C2124] tabular-nums">
                      {endorsedCountriesCount}
                    </div>
                    <h3 className="mt-2 font-bold text-base text-[#1C2124]">
                      {pack.about.impact83Title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#2C3236] leading-relaxed">
                      {pack.about.impact83Body}
                    </p>
                  </div>
                  <div className="rounded-[28px] border border-[#1C2124]/12 bg-[#1C2124] p-7 text-white card-elevate">
                    <div className="font-editorial text-4xl font-extrabold text-[#FFD357]">
                      Now
                    </div>
                    <h3 className="mt-2 font-bold text-base text-white">
                      {pack.about.impactNowTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#D1D5DB] leading-relaxed">
                      {pack.about.impactNowBody}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>

              {/* Unified INEW + Declaration Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {HISTORY_TIMELINE.map((m) => (
                  <div
                    key={m.year}
                    className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4"
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#0369A1] tabular-nums">
                      {m.year}
                    </div>
                    <h3 className="mt-1 font-editorial text-base font-bold text-[#1C2124]">
                      {m.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">
                      {m.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "take_action":
        return (
          <section
            key={key}
            aria-labelledby="home-action-heading"
            className="border-t border-[#1C2124]/10 bg-[#FAF8F4] py-14"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-8">
                <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                  {pack.takeAction.kicker}
                </p>
                <h2
                  id="home-action-heading"
                  className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
                >
                  {pack.takeAction.heading}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#4B5358]">
                  {pack.takeAction.desc}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    icon: <Users className="h-5 w-5" aria-hidden="true" />,
                    title: pack.takeAction.cards.joinTitle,
                    desc: pack.takeAction.cards.joinDesc,
                    cta: pack.takeAction.cards.joinCta,
                    to: "/take-action/join",
                    highlight: false,
                  },
                  {
                    icon: <Compass className="h-5 w-5" aria-hidden="true" />,
                    title: pack.takeAction.cards.mpTitle,
                    desc: pack.takeAction.cards.mpDesc,
                    cta: pack.takeAction.cards.mpCta,
                    to: "/take-action/parliamentarian",
                    highlight: true,
                  },
                  {
                    icon: <Sparkles className="h-5 w-5" aria-hidden="true" />,
                    title: pack.takeAction.cards.newsletterTitle,
                    desc: pack.takeAction.cards.newsletterDesc,
                    cta: pack.takeAction.cards.newsletterCta,
                    to: "/take-action",
                    highlight: false,
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className={`flex flex-col justify-between rounded-2xl border p-6 card-elevate ${
                      c.highlight
                        ? "border-[#1C2124] bg-[#FFD357] text-[#1C2124]"
                        : "border-[#1C2124]/12 bg-white text-[#1C2124]"
                    }`}
                  >
                    <div>
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          c.highlight
                            ? "bg-[#1C2124] text-[#FFD357]"
                            : "bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]"
                        }`}
                      >
                        {c.icon}
                      </div>
                      <h3 className="mt-4 font-editorial text-xl font-bold">
                        {c.title}
                      </h3>
                      <p className="mt-2 text-sm opacity-90 leading-relaxed">
                        {c.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(c.to)}
                      className={`mt-5 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        c.highlight
                          ? "bg-[#1C2124] text-[#FFD357] hover:bg-[#2C3236]"
                          : "border border-[#1C2124]/20 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      }`}
                    >
                      <span>{c.cta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "members_wall":
        return (
          <section
            key={key}
            aria-labelledby="home-members-heading"
            className="border-t border-[#1C2124]/10 bg-white py-14"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                    {publishedMembers.length} {pack.about.membersHeading}
                  </div>
                  <h2
                    id="home-members-heading"
                    className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]"
                  >
                    {pack.about.membersHeading}
                  </h2>
                  <p className="mt-1 text-sm text-[#4B5358] max-w-2xl">
                    {pack.about.membersDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/about#members")}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
                >
                  <span>{pack.about.seeAllMembers} ({publishedMembers.length})</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {memberPreview.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                          {m.country}
                        </span>
                        {m.steeringCommittee && (
                          <span className="rounded-full bg-[#FFD357] px-2 py-0.5 text-[10px] font-bold text-[#1C2124]">
                            {pack.about.steeringBadge}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-semibold text-sm text-[#1C2124]">
                        {m.name}
                      </h3>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-[#4B5358]">
                      {m.focus}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "newsletter":
        // Rendered globally in PublicLayout so it remains persistent across all pages
        return null;

      default:
        return null;
    }
  };

  return <>{orderedSections.map((sec) => renderSection(sec.key))}</>;
}
