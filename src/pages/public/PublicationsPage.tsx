import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Download, ExternalLink, FileText, Search } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { usePageOverride } from "../../utils/pageOverrides";
import { EmptyState, GlossaryRichText, Select } from "../../components/ui";

export function PublicationsPage() {
  const { cmsState, publishedPublications } = useCms();
  const { locale, pack } = useI18n();
  const { route, params, navigate, query } = useRouter();
  const pageOverride = usePageOverride("/publications");

  const [searchQuery, setSearchQuery] = useState("");
  const [themeFilter, setThemeFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>(() => query.get("type") || "all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");

  const activePublication =
    route.pattern === "/publications/:id"
      ? publishedPublications.find((p) => p.id === params.id) ?? null
      : null;

  const themes = useMemo(
    () => Array.from(new Set(publishedPublications.map((p) => p.theme))).sort(),
    [publishedPublications]
  );

  // Explicitly ensure Statement is always selectable alongside all types in dataset
  const types = useMemo(() => {
    const base = new Set<string>(publishedPublications.map((p) => p.type));
    base.add("Statement");
    return Array.from(base).sort();
  }, [publishedPublications]);

  const countries = useMemo(
    () => Array.from(new Set(publishedPublications.map((p) => p.country))).sort(),
    [publishedPublications]
  );

  const years = useMemo(
    () =>
      Array.from(new Set(publishedPublications.map((p) => String(p.year)))).sort((a, b) =>
        b.localeCompare(a)
      ),
    [publishedPublications]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedPublications.filter((p) => {
      if (themeFilter !== "all" && p.theme !== themeFilter) return false;
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      if (countryFilter !== "all" && p.country !== countryFilter) return false;
      if (yearFilter !== "all" && String(p.year) !== yearFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.summary} ${p.country} ${p.theme} ${p.authorOrg ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedPublications, searchQuery, themeFilter, typeFilter, countryFilter, yearFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setThemeFilter("all");
    setTypeFilter("all");
    setCountryFilter("all");
    setYearFilter("all");
  };

  // Dedicated Report Findings Page (/publications/:id)
  if (route.pattern === "/publications/:id") {
    if (!activePublication) {
      return (
        <div className="bg-[#FAF8F4] py-16">
          <div className="mx-auto max-w-3xl px-4">
            <EmptyState
              title={pack.publications.emptyTitle}
              description={pack.publications.emptyDesc}
              actionLabel={pack.publications.backToLibrary}
              onAction={() => navigate("/publications")}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="bg-[#FAF8F4] py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => navigate("/publications")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
            <span>{pack.publications.backToLibrary}</span>
          </button>

          <article className="rounded-3xl border border-[#1C2124]/15 bg-white p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[#FFD357] px-3 py-1 font-bold text-[#1C2124]">
                {activePublication.type}
              </span>
              <span className="rounded-full bg-[#E0F2FE] px-3 py-1 font-bold text-[#075985]">
                {activePublication.theme}
              </span>
              <span className="rounded-full bg-[#FAF8F4] border border-[#1C2124]/15 px-3 py-1 font-semibold text-[#1C2124]">
                {activePublication.country} · {activePublication.dateLabel ?? activePublication.year}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124] leading-tight">
              {activePublication.title}
            </h1>

            <p className="text-sm font-semibold text-[#4B5358]">
              {activePublication.authorOrg ?? activePublication.source}
            </p>

            <p className="text-base text-[#2C3236] leading-relaxed">
              <GlossaryRichText
                text={activePublication.summary}
                glossary={cmsState.glossary}
                locale={locale}
                tooltipPrefix={pack.common.glossaryTooltipPrefix}
              />
            </p>

            {activePublication.keyFindings && activePublication.keyFindings.length > 0 && (
              <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] p-5 sm:p-6">
                <h2 className="font-editorial text-xl font-bold text-[#1C2124]">
                  {pack.publications.keyFindingsTitle}
                </h2>
                <ul className="mt-3 list-disc ps-5 space-y-2 text-sm text-[#1C2124] leading-relaxed">
                  {activePublication.keyFindings.map((finding) => (
                    <li key={finding}>
                      <GlossaryRichText
                        text={finding}
                        glossary={cmsState.glossary}
                        locale={locale}
                        tooltipPrefix={pack.common.glossaryTooltipPrefix}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4 text-xs text-[#4B5358]">
              <div className="font-bold uppercase tracking-wider rtl:tracking-normal text-[#1C2124]">
                {pack.publications.citationTitle}
              </div>
              <p className="mt-1">
                {activePublication.authorOrg ?? activePublication.source} ({activePublication.year}).{" "}
                <em>{activePublication.title}</em>.{" "}
                <bdi dir="ltr">{activePublication.url}</bdi>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={activePublication.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236]"
              >
                <span>{pack.publications.openExternal}</span>
                <ExternalLink className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </a>
              {activePublication.pdfUrl && (
                <a
                  href={activePublication.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1C2124]/20 bg-white px-5 py-2.5 text-sm font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{pack.publications.downloadPdf}</span>
                </a>
              )}
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {pageOverride?.noticeBanner && (
          <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
            {pageOverride.noticeBanner}
          </div>
        )}
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
            {pageOverride?.kicker || pack.publications.kicker}
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
            {pageOverride?.heading || pack.publications.heading}
          </h1>
          <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
            {pageOverride?.intro || pack.publications.desc}
          </p>
        </div>

        {/* Faceted Filters */}
        <div className="rounded-2xl border border-[#1C2124]/15 bg-white p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-1">
            <label
              htmlFor="pub-search"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
            >
              {pack.common.search}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5358]"
                aria-hidden="true"
              />
              <input
                id="pub-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={pack.publications.searchPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] ps-9 pe-3 py-2 text-sm text-[#1C2124]"
              />
            </div>
          </div>

          <Select
            label={pack.publications.filterTheme}
            value={themeFilter}
            onChange={setThemeFilter}
            options={[
              { value: "all", label: pack.publications.allThemes },
              ...themes.map((t) => ({ value: t, label: t })),
            ]}
          />

          <Select
            label={pack.publications.filterType}
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "all", label: pack.publications.allTypes },
              ...types.map((t) => ({ value: t, label: t })),
            ]}
          />

          <Select
            label={pack.publications.filterCountry}
            value={countryFilter}
            onChange={setCountryFilter}
            options={[
              { value: "all", label: pack.publications.allCountries },
              ...countries.map((c) => ({ value: c, label: c })),
            ]}
          />

          <Select
            label={pack.publications.filterYear}
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { value: "all", label: pack.publications.allYears },
              ...years.map((y) => ({ value: y, label: y })),
            ]}
          />
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <EmptyState
            title={pack.publications.emptyTitle}
            description={pack.publications.emptyDesc}
            actionLabel={pack.publications.clearFilters}
            onAction={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((pub) => (
              <article
                key={pub.id}
                className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-6 card-elevate"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 font-bold text-[#1C2124]">
                      {pub.type}
                    </span>
                    <span className="font-semibold text-[#4B5358] tabular-nums">
                      {pub.country} · {pub.year}
                    </span>
                  </div>

                  <h2 className="mt-3 font-editorial text-xl font-bold text-[#1C2124] leading-snug">
                    {pub.title}
                  </h2>

                  <div className="mt-1.5 text-xs font-semibold text-[#0369A1]">
                    {pub.theme} · {pub.source}
                  </div>

                  <p className="mt-2.5 line-clamp-3 text-sm text-[#4B5358] leading-relaxed">
                    {pub.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/publications/${pub.id}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C2124] hover:text-[#0369A1]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                    <span>{pack.publications.readFindings}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                  </button>

                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4B5358] hover:text-[#0369A1]"
                  >
                    <span>{pack.publications.openExternal}</span>
                    <ExternalLink className="h-3 w-3 rtl-flip" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
