import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { FAQ_ITEMS } from "../../data/declaration";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { CityExplainer } from "../../components/interactive/CityExplainer";
import { usePageOverride } from "../../utils/pageOverrides";
import { EmptyState, GlossaryRichText } from "../../components/ui";

export function IssuePage() {
  const { cmsState, publishedCaseStudies } = useCms();
  const { locale, pack } = useI18n();
  const { navigate } = useRouter();
  const pageOverride = usePageOverride("/issue");

  const [glossaryQuery, setGlossaryQuery] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [storyFilter, setStoryFilter] = useState<string>("All");

  const filteredStories = useMemo(() => {
    if (storyFilter === "All") return publishedCaseStudies;
    return publishedCaseStudies.filter((s) => s.kind === storyFilter);
  }, [publishedCaseStudies, storyFilter]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return cmsState.glossary;
    return cmsState.glossary.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.shortDef.toLowerCase().includes(q) ||
        g.fullDef.toLowerCase().includes(q) ||
        (g.localizedTerm?.[locale]?.toLowerCase().includes(q) ?? false)
    );
  }, [cmsState.glossary, glossaryQuery, locale]);

  const explainerCards = [
    {
      title: pack.issue.whichWeaponsTitle,
      body: pack.issue.whichWeaponsBody,
    },
    {
      title: pack.issue.populatedAreaTitle,
      body: pack.issue.populatedAreaBody,
    },
    {
      title: pack.issue.wideAreaTitle,
      body: pack.issue.wideAreaBody,
    },
    {
      title: pack.issue.ninetyPercentTitle,
      body: pack.issue.ninetyPercentBody,
    },
  ];

  return (
    <div className="bg-[#FAF8F4]">
      {/* Core Readable EWIPA Explainer */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {pageOverride?.noticeBanner && (
            <div className="mb-6 rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
              {pageOverride.noticeBanner}
            </div>
          )}
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pageOverride?.kicker || pack.issue.kicker}
            </p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
              {pageOverride?.heading || pack.issue.heading}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#2C3236] leading-relaxed">
              <GlossaryRichText
                text={pageOverride?.intro || pack.issue.intro}
                glossary={cmsState.glossary}
                locale={locale}
                tooltipPrefix={pack.common.glossaryTooltipPrefix}
              />
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            {explainerCards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-2xl border border-[#1C2124]/12 bg-white p-6"
              >
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFD357] text-xs font-extrabold text-[#1C2124] tabular-nums">
                  0{idx + 1}
                </div>
                <h2 className="mt-3 font-editorial text-2xl font-bold text-[#1C2124]">
                  {card.title}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                  <GlossaryRichText
                    text={card.body}
                    glossary={cmsState.glossary}
                    locale={locale}
                    tooltipPrefix={pack.common.glossaryTooltipPrefix}
                  />
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3-Layer City Street Explainer */}
      <CityExplainer />

      {/* Case Studies & Survivor Stories (Non-graphic ethical framing) */}
      {publishedCaseStudies.length > 0 && (
        <section className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                  Case Studies, Survivor &amp; Staff Stories
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-bold text-[#1C2124]">
                  Documented urban harm &amp; human resilience
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Survivor Story", "Case Study", "Field Dispatch", "Staff Story"].map(
                  (kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setStoryFilter(kind)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                        storyFilter === kind
                          ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                          : "border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      }`}
                    >
                      {kind}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredStories.map((cs) => (
                <article
                  key={cs.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[#1C2124] px-2.5 py-0.5 font-bold text-[#FFD357]">
                        {cs.kind} · {cs.country}
                      </span>
                      <span className="text-[#4B5358] font-medium">{cs.date}</span>
                    </div>
                    <h3 className="mt-3 font-editorial text-xl font-bold text-[#1C2124]">
                      {cs.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#2C3236] leading-relaxed">
                      <GlossaryRichText
                        text={cs.fullStory}
                        glossary={cmsState.glossary}
                        locale={locale}
                        tooltipPrefix={pack.common.glossaryTooltipPrefix}
                      />
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {cs.impactAreas.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-white border border-[#1C2124]/10 px-2 py-0.5 font-semibold text-[#4B5358]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {cs.sourceUrl && (
                      <a
                        href={cs.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#0369A1] hover:underline"
                      >
                        <span>{cs.sourceOrg}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <section id="faq" className="border-t border-[#1C2124]/10 bg-[#FAF8F4] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-3xl font-bold text-[#1C2124] mb-6">
            {pack.issue.faqHeading}
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#1C2124]/12 bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="flex w-full min-h-[52px] items-center justify-between gap-3 px-5 py-4 text-start font-editorial text-lg font-bold text-[#1C2124] hover:bg-[#FFF6DC]/50 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#4B5358] transition-transform duration-150 ${
                        open ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {open && (
                    <div className="border-t border-[#1C2124]/10 px-5 py-4 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                      <GlossaryRichText
                        text={item.a}
                        glossary={cmsState.glossary}
                        locale={locale}
                        tooltipPrefix={pack.common.glossaryTooltipPrefix}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Searchable Glossary Section */}
      <section id="glossary" className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-editorial text-3xl font-bold text-[#1C2124]">
                {pack.issue.glossaryHeading}
              </h2>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <label htmlFor="glossary-search" className="sr-only">
                {pack.issue.glossarySearchPlaceholder}
              </label>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4B5358]"
                aria-hidden="true"
              />
              <input
                id="glossary-search"
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder={pack.issue.glossarySearchPlaceholder}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] ps-9 pe-3 py-2 text-sm text-[#1C2124] placeholder:text-[#4B5358]"
              />
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <EmptyState
              title={pack.common.noResults}
              description={pack.issue.glossarySearchPlaceholder}
              actionLabel={pack.common.reset}
              onAction={() => setGlossaryQuery("")}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGlossary.map((g) => (
                <article
                  key={g.id}
                  className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5"
                >
                  <h3 className="font-editorial text-xl font-bold text-[#1C2124] capitalize">
                    {g.localizedTerm?.[locale] ?? g.term}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-[#0369A1]">
                    {g.localizedShortDef?.[locale] ?? g.shortDef}
                  </p>
                  <p className="mt-2 text-sm text-[#2C3236] leading-relaxed">
                    {g.localizedFullDef?.[locale] ?? g.fullDef}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Resources Link-Out */}
          <div className="mt-10 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-2xl font-bold text-white">
                {pack.issue.resourcesCtaTitle}
              </h3>
              <p className="mt-1 text-sm text-[#D1D5DB]">
                {pack.issue.resourcesCtaBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/publications")}
                className="min-h-[42px] rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138]"
              >
                {pack.publications.heading}
              </button>
              <button
                type="button"
                onClick={() => navigate("/resources")}
                className="min-h-[42px] rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                {pack.nav.resources}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
