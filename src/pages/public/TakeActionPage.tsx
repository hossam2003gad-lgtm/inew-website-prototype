import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Megaphone,
  Newspaper,
  Users,
} from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import { formatDisplayDate } from "../../utils/date";
import { usePageOverride } from "../../utils/pageOverrides";
import { Modal, Select } from "../../components/ui";

export function TakeActionPage() {
  const { cmsState, publishedLatest, publishedMembers, endorsedCountriesCount } = useCms();
  const { locale, pack } = useI18n();
  const { params, query, navigate } = useRouter();
  const { pushToast } = useToast();
  const pageOverride = usePageOverride("/take-action");

  const [selectedCountryName, setSelectedCountryName] = useState(
    () => query.get("country") || "Ireland"
  );
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [copiedWhich, setCopiedWhich] = useState<"letter" | "question" | null>(null);

  const [joinOrg, setJoinOrg] = useState("");
  const [joinCountry, setJoinCountry] = useState("");
  const [joinEmail, setJoinEmail] = useState("");
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  useEffect(() => {
    const qc = query.get("country");
    if (qc) setSelectedCountryName(qc);
  }, [query]);

  useEffect(() => {
    const sec = params.section;
    if (!sec) return;
    const mapId: Record<string, string> = {
      join: "join-inew",
      parliamentarian: "parliamentarian-appeal",
      materials: "campaign-materials",
      events: "events-calendar",
      media: "media-centre",
      contact: "media-centre",
    };
    const targetId = mapId[sec];
    if (targetId) {
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      });
    }
  }, [params.section]);

  const selectedCountry = useMemo(
    () =>
      cmsState.countries.find(
        (c) => c.name.toLowerCase() === selectedCountryName.toLowerCase()
      ) ?? cmsState.countries[0],
    [cmsState.countries, selectedCountryName]
  );

  const countryOptions = useMemo(
    () =>
      [...cmsState.countries]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({
          value: c.name,
          label: c.name,
          badge: c.endorsed ? pack.hero.endorsedBadge : pack.hero.notEndorsedBadge,
        })),
    [cmsState.countries, pack.hero.endorsedBadge, pack.hero.notEndorsedBadge]
  );

  const copyText = async (which: "letter" | "question", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard denials
    }
    setCopiedWhich(which);
    pushToast({ variant: "success", title: pack.takeAction.appealSection.copied });
    window.setTimeout(() => setCopiedWhich(null), 2000);
  };

  const downloadBriefing = () => {
    const content = [
      `INEW — ${pack.takeAction.appealSection.briefingTitle}`,
      `Country: ${selectedCountry.name}`,
      `Status: ${selectedCountry.endorsed ? `Endorsed (${selectedCountry.endorsedDate || "2022-11"})` : "Not yet endorsed"}`,
      `Action Ask: ${selectedCountry.parliamentaryAsk}`,
      "",
      "MODEL PARLIAMENTARY LETTER:",
      pack.takeAction.appealSection.modelLetterBody,
      "",
      "MODEL PARLIAMENTARY QUESTION:",
      pack.takeAction.appealSection.modelQuestionBody,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inew-mp-briefing-${selectedCountry.name.toLowerCase().replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast({ variant: "success", title: "5-minute MP briefing downloaded" });
  };

  const eventsList = publishedLatest.filter((i) => i.kind === "Event");

  return (
    <div className="bg-[#FAF8F4]">
      {/* Overview + 3 Cards */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {pageOverride?.noticeBanner && (
            <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
              {pageOverride.noticeBanner}
            </div>
          )}
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1]">
              {pageOverride?.kicker || pack.takeAction.kicker}
            </p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-bold text-[#1C2124]">
              {pageOverride?.heading || pack.takeAction.heading}
            </h1>
            <p className="mt-2 text-base text-[#4B5358] leading-relaxed">
              {pageOverride?.intro || pack.takeAction.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="#join-inew"
              className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 hover:border-[#1C2124] transition-colors"
            >
              <div className="font-editorial text-xl font-bold text-[#1C2124]">
                {pack.takeAction.cards.joinTitle}
              </div>
              <p className="mt-1.5 text-xs text-[#4B5358]">
                {pack.takeAction.cards.joinDesc}
              </p>
            </a>
            <a
              href="#parliamentarian-appeal"
              className="rounded-2xl border border-[#1C2124] bg-[#FFD357] p-5 text-[#1C2124]"
            >
              <div className="font-editorial text-xl font-bold">
                {pack.takeAction.cards.mpTitle}
              </div>
              <p className="mt-1.5 text-xs text-[#1C2124]/90">
                {pack.takeAction.cards.mpDesc}
              </p>
            </a>
            <a
              href="#media-centre"
              className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 hover:border-[#1C2124] transition-colors"
            >
              <div className="font-editorial text-xl font-bold text-[#1C2124]">
                {pack.takeAction.mediaSection.heading}
              </div>
              <p className="mt-1.5 text-xs text-[#4B5358]">
                {pack.takeAction.mediaSection.desc}
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* International Parliamentary Appeal */}
      <section
        id="parliamentarian-appeal"
        className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124]">
                  {pack.takeAction.appealSection.heading}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#4B5358] leading-relaxed">
                  {pack.takeAction.appealSection.desc}
                </p>
              </div>

              {/* Dynamic Country Status Selector */}
              <div className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-5 space-y-4">
                <Select
                  label={pack.takeAction.appealSection.selectCountryLabel}
                  value={selectedCountry.name}
                  onChange={setSelectedCountryName}
                  options={countryOptions}
                  searchable
                />

                <div
                  className={`rounded-xl border p-4 ${
                    selectedCountry.endorsed
                      ? "border-[#0369A1]/25 bg-[#E0F2FE]"
                      : "border-[#FFD357] bg-[#FFF6DC]"
                  }`}
                >
                  <div className="font-bold text-sm text-[#1C2124]">
                    {selectedCountry.endorsed
                      ? `${selectedCountry.name}: ${pack.takeAction.appealSection.statusEndorsedPrefix} ${
                          selectedCountry.endorsedDate || "2022-11"
                        }`
                      : `${selectedCountry.name}: ${pack.takeAction.appealSection.statusNotEndorsedPrefix}`}
                  </div>
                  <p className="mt-1 text-xs text-[#2C3236] leading-relaxed">
                    {selectedCountry.parliamentaryAsk}
                  </p>
                </div>

                {/* 5-Minute MP Briefing Preview + Download */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C2124]/12 bg-white p-4">
                  <div>
                    <div className="text-sm font-bold text-[#1C2124]">
                      {pack.takeAction.appealSection.briefingTitle}
                    </div>
                    <p className="text-xs text-[#4B5358]">
                      {pack.takeAction.appealSection.briefingDesc}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBriefingOpen(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                      <span>{pack.takeAction.appealSection.briefingBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadBriefing}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3.5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>TXT</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Translated Model Letter & Model Parliamentary Question */}
              <div className="grid grid-cols-1 gap-4">
                <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-editorial text-lg font-bold text-[#1C2124]">
                      {pack.takeAction.appealSection.modelLetterTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "letter",
                          pack.takeAction.appealSection.modelLetterBody
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#1C2124]/20 bg-white px-3 py-1 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                    >
                      {copiedWhich === "letter" ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedWhich === "letter"
                          ? pack.takeAction.appealSection.copied
                          : pack.takeAction.appealSection.copyLetter}
                      </span>
                    </button>
                  </div>
                  <p className="text-sm text-[#2C3236] leading-relaxed">
                    {pack.takeAction.appealSection.modelLetterBody}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-editorial text-lg font-bold text-[#1C2124]">
                      {pack.takeAction.appealSection.modelQuestionTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          "question",
                          pack.takeAction.appealSection.modelQuestionBody
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#1C2124]/20 bg-white px-3 py-1 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                    >
                      {copiedWhich === "question" ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedWhich === "question"
                          ? pack.takeAction.appealSection.copied
                          : pack.takeAction.appealSection.copyQuestion}
                      </span>
                    </button>
                  </div>
                  <p className="text-sm text-[#2C3236] leading-relaxed">
                    {pack.takeAction.appealSection.modelQuestionBody}
                  </p>
                </div>
              </div>
            </div>

            {/* Signatories List */}
            <aside className="lg:col-span-5 rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 text-white space-y-4">
              <div>
                <h3 className="font-editorial text-2xl font-bold text-[#FFD357]">
                  {pack.takeAction.appealSection.signatoriesHeading}
                </h3>
                <p className="mt-1 text-xs text-[#D1D5DB]">
                  {pack.takeAction.appealSection.signatoriesDesc}
                </p>
              </div>
              <ul className="divide-y divide-white/10">
                {cmsState.signatories.map((sig) => (
                  <li key={sig.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-white">{sig.name}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-[#FFD357] tabular-nums">
                        {sig.signedDate}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#D1D5DB]">
                      {sig.role} · {sig.parliament} ({sig.country})
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* Join INEW as an NGO Member */}
      <section
        id="join-inew"
        className="border-t border-[#1C2124]/10 bg-[#FAF8F4] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFD357] text-[#1C2124]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-editorial text-3xl font-bold text-[#1C2124]">
              {pack.takeAction.joinSection.heading}
            </h2>
            <div>
              <h3 className="text-sm font-bold text-[#0369A1]">
                {pack.takeAction.joinSection.eligibilityTitle}
              </h3>
              <p className="mt-1 text-sm text-[#2C3236] leading-relaxed">
                {pack.takeAction.joinSection.eligibilityBody}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0369A1]">
                {pack.takeAction.joinSection.benefitsTitle}
              </h3>
              <ul className="mt-2 list-disc ps-5 space-y-1.5 text-sm text-[#2C3236]">
                {pack.takeAction.joinSection.benefitsList.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#1C2124]/15 bg-white p-6">
            {joinSubmitted ? (
              <div className="flex items-start gap-3 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-sm text-[#15803D]">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">{pack.takeAction.joinSection.applySuccess}</p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!joinOrg.trim() || !joinEmail.trim()) return;
                  setJoinSubmitted(true);
                  pushToast({
                    variant: "success",
                    title: pack.takeAction.joinSection.applySuccess,
                  });
                }}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="join-org-name"
                    className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                  >
                    {pack.portal.registerOrgLabel}
                  </label>
                  <input
                    id="join-org-name"
                    type="text"
                    required
                    value={joinOrg}
                    onChange={(e) => setJoinOrg(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3.5 py-2 text-sm text-[#1C2124]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="join-org-country"
                      className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                    >
                      {pack.portal.registerCountryLabel}
                    </label>
                    <input
                      id="join-org-country"
                      type="text"
                      required
                      value={joinCountry}
                      onChange={(e) => setJoinCountry(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3.5 py-2 text-sm text-[#1C2124]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="join-org-email"
                      className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]"
                    >
                      {pack.portal.emailLabel}
                    </label>
                    <input
                      id="join-org-email"
                      type="email"
                      required
                      value={joinEmail}
                      onChange={(e) => setJoinEmail(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3.5 py-2 text-sm text-[#1C2124]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
                >
                  {pack.takeAction.joinSection.applyBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Campaign Materials, Events Calendar & Media Centre */}
      <section
        id="campaign-materials"
        className="border-t border-[#1C2124]/10 bg-white py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Campaign Materials */}
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
              <Megaphone className="h-4 w-4" aria-hidden="true" />
              <span>{pack.takeAction.materialsSection.heading}</span>
            </div>
            <p className="text-sm text-[#4B5358] max-w-2xl">
              {pack.takeAction.materialsSection.desc}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: "Political Declaration Key Messages",
                  desc: "Core talking points on why 90% of casualties in populated areas are civilians and how states implement Section 3.3.",
                  action: () => navigate("/declaration"),
                },
                {
                  title: "Explosive Weapons Monitor Data Graphics",
                  desc: "Verified Q2 2026 stats (5,008 incidents · 54 countries · 1,432 infrastructure incidents) ready for campaign briefings.",
                  action: () => navigate("/monitor"),
                },
                {
                  title: "INEW Social Media Channels & Hashtags",
                  desc: "Follow & amplify #StopBombingCivilians and #EWIPA via Bluesky @explosiveweapon.bsky.social and X @explosiveweapon.",
                  action: () => navigate("/latest#social"),
                },
              ].map((mat) => (
                <div
                  key={mat.title}
                  className="flex flex-col justify-between rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5"
                >
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#1C2124]">
                      {mat.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">
                      {mat.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={mat.action}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0369A1] hover:underline"
                  >
                    <span>{pack.common.learnMore}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Events Calendar */}
          <div id="events-calendar" className="space-y-5 pt-4 border-t border-[#1C2124]/10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{pack.takeAction.eventsSection.heading}</span>
            </div>
            <p className="text-sm text-[#4B5358] max-w-2xl">
              {pack.takeAction.eventsSection.desc}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cmsState.conferences.slice(0, 2).map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5"
                >
                  <div className="text-xs font-bold text-[#0369A1]">
                    {c.dates} · {c.location}
                  </div>
                  <h3 className="mt-1 font-editorial text-lg font-bold text-[#1C2124]">
                    {c.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4B5358]">{c.summary}</p>
                </div>
              ))}
              {eventsList.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5"
                >
                  <div className="text-xs font-bold text-[#0369A1] tabular-nums">
                    {formatDisplayDate(ev.isoDate, locale)} · {ev.source}
                  </div>
                  <h3 className="mt-1 font-editorial text-lg font-bold text-[#1C2124]">
                    {ev.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4B5358]">{ev.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Media Centre */}
          <div
            id="media-centre"
            className="rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-6 sm:p-8 text-white"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
                  <Newspaper className="h-4 w-4" aria-hidden="true" />
                  <span>{pack.takeAction.mediaSection.heading}</span>
                </div>
                <p className="text-sm text-[#D1D5DB] leading-relaxed">
                  {pack.takeAction.mediaSection.desc}
                </p>
                <div className="pt-2 text-xs text-[#FAF8F4] space-y-1">
                  <div>
                    <strong className="text-[#FFD357]">
                      {pack.takeAction.mediaSection.pressContactLabel}:
                    </strong>{" "}
                    <a href="mailto:info@inew.org" className="underline">
                      <bdi dir="ltr">info@inew.org</bdi>
                    </a>
                  </div>
                  <div>
                    <strong className="text-[#FFD357]">
                      {pack.takeAction.mediaSection.spokespeopleLabel}:
                    </strong>{" "}
                    INEW Global Secretariat &amp; Steering Committee ({publishedMembers.length}{" "}
                    members · {endorsedCountriesCount} endorsing states)
                  </div>
                </div>
              </div>
              <a
                href="https://inew.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#FFD357] px-5 py-2.5 text-sm font-bold text-[#1C2124] hover:bg-[#F4C138]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>inew.org</span>
                <ExternalLink className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Minute MP Briefing Preview Modal */}
      <Modal
        open={briefingOpen}
        onClose={() => setBriefingOpen(false)}
        title={`${pack.takeAction.appealSection.briefingTitle} — ${selectedCountry.name}`}
        size="lg"
        closeLabel={pack.common.close}
        footer={
          <button
            type="button"
            onClick={downloadBriefing}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{pack.publications.downloadPdf} (TXT)</span>
          </button>
        }
      >
        <div className="space-y-4 text-sm text-[#2C3236] leading-relaxed">
          <div className="rounded-xl bg-[#FFF6DC] border border-[#FFD357] p-4">
            <strong className="text-[#1C2124]">Country Status:</strong>{" "}
            {selectedCountry.endorsed
              ? `Endorsed (${selectedCountry.endorsedDate || "2022-11"})`
              : "Not yet endorsed"}{" "}
            · {selectedCountry.implementationNote}
          </div>
          <p>
            <strong>Why Parliamentarians Act:</strong> Explosive weapons with wide area
            effects kill and injure civilians at ~90% share in populated cities, destroying
            hospitals, schools, and water grids.
          </p>
          <p>
            <strong>Parliamentary Ask ({selectedCountry.name}):</strong>{" "}
            {selectedCountry.parliamentaryAsk}
          </p>
        </div>
      </Modal>
    </div>
  );
}
