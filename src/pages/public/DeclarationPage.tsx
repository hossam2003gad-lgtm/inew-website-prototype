import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe2,
  MapPin,
} from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { usePageOverride } from "../../utils/pageOverrides";
import { GlossaryRichText } from "../../components/ui";

export function DeclarationPage() {
  const { cmsState } = useCms();
  const { locale, setLocale, localesMeta, pack } = useI18n();
  const { route, params, navigate } = useRouter();
  const pageOverride = usePageOverride("/declaration");

  const commitmentAreas = cmsState.commitmentAreas;
  const conferences = cmsState.conferences;

  const [fullTextExpanded, setFullTextExpanded] = useState(true);

  const activeArea =
    route.pattern === "/declaration/:area"
      ? commitmentAreas.find((a) => a.id === params.area) ?? commitmentAreas[0]
      : null;

  const isConferencesView = route.pattern === "/conferences";

  // Dedicated 6-Step Commitment Area Template View (/declaration/:area)
  if (activeArea) {
    const steps = [
      { num: "01", label: pack.declaration.step1Says, body: activeArea.declarationText },
      { num: "02", label: pack.declaration.step2Practice, body: activeArea.inPractice },
      { num: "03", label: pack.declaration.step3GoodImpl, body: activeArea.goodImplementation },
      { num: "04", label: pack.declaration.step4StateExamples, body: activeArea.stateExamples },
      { num: "05", label: pack.declaration.step5MonitorSurvey, body: activeArea.monitorSurvey },
      { num: "06", label: pack.declaration.step6InewAsk, body: activeArea.inewAsk },
    ];

    return (
      <div className="bg-[#FAF8F4] py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate("/declaration")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
              <span>{pack.declaration.backToDeclaration}</span>
            </button>

            <div className="flex flex-wrap gap-1.5">
              {commitmentAreas.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => navigate(`/declaration/${area.id}`)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border transition-colors ${
                    area.id === activeArea.id
                      ? "bg-[#1C2124] text-[#FFD357] border-[#1C2124]"
                      : "bg-white text-[#2C3236] border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                  }`}
                >
                  {area.number}
                </button>
              ))}
            </div>
          </div>

          <header className="rounded-2xl border border-[#1C2124]/15 bg-white p-6 sm:p-8">
            <span className="inline-flex rounded-full bg-[#FFD357] px-3 py-1 text-xs font-bold text-[#1C2124]">
              {pack.declaration.commitmentsHeading} · {activeArea.number}
            </span>
            <h1 className="mt-3 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]">
              {activeArea.title}
            </h1>
            <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
              {activeArea.summary}
            </p>
          </header>

          {/* 6-Step Annex B Structured Template */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map((s) => (
              <article
                key={s.num}
                className={`rounded-2xl border p-5 ${
                  s.num === "01"
                    ? "border-[#FFD357] bg-[#FFF6DC]"
                    : s.num === "06"
                    ? "border-[#1C2124] bg-[#1C2124] text-white"
                    : "border-[#1C2124]/12 bg-white"
                }`}
              >
                <div
                  className={`text-xs font-bold uppercase tracking-wider rtl:tracking-normal ${
                    s.num === "06" ? "text-[#FFD357]" : "text-[#0369A1]"
                  }`}
                >
                  {s.num} · {s.label}
                </div>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    s.num === "06" ? "text-[#FAF8F4]" : "text-[#2C3236]"
                  }`}
                >
                  <GlossaryRichText
                    text={s.body}
                    glossary={cmsState.glossary}
                    locale={locale}
                    tooltipPrefix={pack.common.glossaryTooltipPrefix}
                  />
                </p>
                {s.num === "04" && activeArea.unodaRepoUrl && (
                  <a
                    href={activeArea.unodaRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0369A1] hover:underline"
                  >
                    <span>{pack.declaration.unodaRepoLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4]">
      {/* Conferences Spotlight if /conferences route */}
      {!isConferencesView && (
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            {pageOverride?.noticeBanner && (
              <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
                {pageOverride.noticeBanner}
              </div>
            )}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                  {pageOverride?.kicker || pack.declaration.kicker}
                </p>
                <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
                  {pageOverride?.heading || pack.declaration.heading}
                </h1>
                {pageOverride?.intro && (
                  <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
                    {pageOverride.intro}
                  </p>
                )}
              </div>

              {/* Switch Declaration Language Directly */}
              <div className="flex flex-wrap items-center gap-1.5">
                {localesMeta.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLocale(l.code)}
                    className={`min-h-[36px] rounded-xl border px-2.5 py-1 text-xs font-bold transition-colors ${
                      locale === l.code
                        ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                        : "border-[#1C2124]/15 bg-white text-[#2C3236] hover:bg-[#FFF6DC]"
                    }`}
                  >
                    {l.nativeName}
                  </button>
                ))}
              </div>
            </div>

            {/* Plain-Language Summary */}
            <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#1C2124]">
                <Globe2 className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <span>{pack.declaration.plainSummaryTitle}</span>
              </div>
              <p className="mt-2 font-editorial text-lg sm:text-xl font-semibold text-[#1C2124] leading-relaxed">
                <GlossaryRichText
                  text={pack.declaration.plainSummary}
                  glossary={cmsState.glossary}
                  locale={locale}
                  tooltipPrefix={pack.common.glossaryTooltipPrefix}
                />
              </p>
              <p className="mt-2 text-xs text-[#4B5358]">
                {pack.declaration.officialTextNote}
              </p>
            </div>

            {/* Full Political Declaration Text (7 languages incl. Arabic RTL) */}
            <div className="rounded-2xl border border-[#1C2124]/15 bg-white overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 bg-[#FAF8F4] px-6 py-4">
                <h2 className="font-editorial text-2xl font-bold text-[#1C2124]">
                  {pack.declaration.fullTextTitle}
                </h2>
                <button
                  type="button"
                  aria-expanded={fullTextExpanded}
                  onClick={() => setFullTextExpanded((v) => !v)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                >
                  <span>
                    {fullTextExpanded
                      ? pack.declaration.hideFullText
                      : pack.declaration.readFullText}
                  </span>
                  {fullTextExpanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {fullTextExpanded && (
                <div className="p-6 sm:p-8 space-y-8">
                  {pack.declaration.sections.map((sec) => (
                    <section key={sec.id} className="space-y-3">
                      <h3 className="font-editorial text-xl font-bold text-[#1C2124] border-b border-[#1C2124]/10 pb-2">
                        {sec.number} · {sec.title}
                      </h3>
                      <div className="space-y-3 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                        {sec.paragraphs.map((para, i) => (
                          <p key={i}>
                            <GlossaryRichText
                              text={para}
                              glossary={cmsState.glossary}
                              locale={locale}
                              tooltipPrefix={pack.common.glossaryTooltipPrefix}
                            />
                          </p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>

            {/* Six Commitment Areas */}
            <div className="pt-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
                {pack.declaration.commitmentsKicker}
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-bold text-[#1C2124]">
                {pack.declaration.commitmentsHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#4B5358] max-w-2xl">
                {pack.declaration.commitmentsDesc}
              </p>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {commitmentAreas.map((area) => (
                  <article
                    key={area.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-white p-5 card-elevate"
                  >
                    <div>
                      <span className="inline-flex rounded-lg bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 text-xs font-extrabold text-[#1C2124] tabular-nums">
                        {area.number}
                      </span>
                      <h3 className="mt-3 font-editorial text-xl font-bold text-[#1C2124]">
                        {area.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#4B5358] leading-relaxed">
                        {area.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/declaration/${area.id}`)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0369A1] hover:underline"
                    >
                      <span>{pack.declaration.viewCommitmentArea}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Conferences & Follow-Up (Shown on /conferences and at bottom of /declaration) */}
      <section
        id="conferences"
        className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pack.declaration.conferencesKicker}
            </p>
            <h2 className="mt-1 font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]">
              {pack.declaration.conferencesHeading}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#4B5358]">
              {pack.declaration.conferencesDesc}
            </p>
          </div>

          <div className="space-y-4">
            {conferences.map((conf) => (
              <article
                key={conf.id}
                className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-6"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#0369A1]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{conf.dates}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{conf.location}</span>
                  </span>
                </div>
                <h3 className="mt-2 font-editorial text-2xl font-bold text-[#1C2124]">
                  {conf.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#4B5358]">
                  {conf.organizers}
                </p>
                <p className="mt-3 text-sm text-[#2C3236] leading-relaxed">
                  {conf.summary}
                </p>

                <div className="mt-4">
                  <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#1C2124]">
                    {pack.declaration.outcomesLabel}
                  </div>
                  <ul className="mt-2 list-disc ps-5 space-y-1 text-sm text-[#2C3236]">
                    {conf.outcomes.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {conf.sourceUrls.map((u, idx) => (
                    <a
                      key={u}
                      href={u}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#0369A1] hover:bg-[#FFF6DC]"
                    >
                      <span>Source {idx + 1}</span>
                      <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
