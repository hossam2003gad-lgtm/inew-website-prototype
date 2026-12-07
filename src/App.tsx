import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Globe,
  Languages,
  Mail,
  PenSquare,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  COMMITMENT_AREAS,
  DECLARATION_LANGS,
  FAQ_ITEMS,
  HISTORY_TIMELINE,
  INITIAL_COUNTRIES,
  INITIAL_GLOSSARY,
  INITIAL_LATEST,
  INITIAL_MEMBERS,
  INITIAL_PUBLICATIONS,
  type CountryRecord,
  type GlossaryEntry,
  type LatestItem,
  type MemberOrg,
} from "./data/inewData";
import { GlossaryTerm } from "./components/GlossaryTerm";
import { WorldMapSection } from "./components/WorldMapSection";
import { CityExplainer } from "./components/CityExplainer";
import { CmsStudioDrawer } from "./components/CmsStudioDrawer";

const STORAGE_KEY = "inew_prototype_cms_v1";

interface StoredState {
  countries: CountryRecord[];
  latest: LatestItem[];
  members: MemberOrg[];
  glossary: GlossaryEntry[];
}

export default function App() {
  const [cmsState, setCmsState] = useState<StoredState>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredState;
          if (parsed.countries && parsed.latest && parsed.members && parsed.glossary) {
            return parsed;
          }
        }
      } catch {
        // Fallback to defaults
      }
    }
    return {
      countries: INITIAL_COUNTRIES,
      latest: INITIAL_LATEST,
      members: INITIAL_MEMBERS,
      glossary: INITIAL_GLOSSARY,
    };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cmsState));
    } catch {
      // Ignore storage quota errors
    }
  }, [cmsState]);

  const [cmsOpen, setCmsOpen] = useState(false);
  const [siteRtl, setSiteRtl] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");

  // Hero Country Lookup
  const [lookupInput, setLookupInput] = useState("United Kingdom");
  const [selectedCountry, setSelectedCountry] = useState<CountryRecord>(INITIAL_COUNTRIES[2]);
  const [lookupFallbackName, setLookupFallbackName] = useState<string | null>(null);

  // Declaration Language & Commitment Accordion
  const [declLang, setDeclLang] = useState<keyof typeof DECLARATION_LANGS>("en");
  const [openCommitment, setOpenCommitment] = useState<string>("military-policy");

  // Latest Filter
  const [latestFilter, setLatestFilter] = useState<string>("All");

  // Publications Filter
  const [pubTheme, setPubTheme] = useState<string>("All");
  const [pubType, setPubType] = useState<string>("All");
  const [pubYear, setPubYear] = useState<string>("All");

  // Members Search
  const [memberQuery, setMemberQuery] = useState<string>("");

  // FAQ Accordion
  const [openFaq, setOpenFaq] = useState<number>(0);

  // Newsletter & GDPR Consent
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(false);

  // Live Monitor Headline KPIs (reactive to CMS edits)
  const initialEndorsedCount = 24;
  const currentEndorsedInDataset = cmsState.countries.filter((c) => c.endorsed).length;
  const liveEndorsedTotal = 88 + (currentEndorsedInDataset - initialEndorsedCount);
  const harmCountriesCount = 34 + (cmsState.countries.filter((c) => c.harmRecorded).length - 13);

  const handleLookupSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = lookupInput.trim().toLowerCase();
    if (!q) return;
    const match = cmsState.countries.find(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.atlasNames?.some((a) => a.toLowerCase().includes(q))
    );
    if (match) {
      setSelectedCountry(match);
      setLookupFallbackName(null);
    } else {
      setLookupFallbackName(lookupInput.trim());
    }
  };

  const handleSaveCountry = (updated: CountryRecord, announceInLatest: boolean) => {
    setCmsState((prev) => {
      const nextCountries = prev.countries.map((c) =>
        c.isoNumeric === updated.isoNumeric ? updated : c
      );
      const nextLatest = announceInLatest
        ? [
            {
              id: `lat-${Date.now()}`,
              date: "07 Dec 2026",
              isoDate: "2026-12-07",
              kind: "Endorsement" as const,
              title: `${updated.name} endorses the Political Declaration`,
              summary: updated.implementationNote,
              source: "INEW" as const,
              url: "#map",
            },
            ...prev.latest,
          ]
        : prev.latest;
      return { ...prev, countries: nextCountries, latest: nextLatest };
    });
    if (selectedCountry.isoNumeric === updated.isoNumeric) {
      setSelectedCountry(updated);
    }
  };

  const filteredLatest = useMemo(() => {
    if (latestFilter === "All") return cmsState.latest;
    return cmsState.latest.filter((item) => item.kind === latestFilter);
  }, [cmsState.latest, latestFilter]);

  const filteredPublications = useMemo(() => {
    return INITIAL_PUBLICATIONS.filter((p) => {
      if (pubTheme !== "All" && p.theme !== pubTheme) return false;
      if (pubType !== "All" && p.type !== pubType) return false;
      if (pubYear !== "All" && String(p.year) !== pubYear) return false;
      return true;
    });
  }, [pubTheme, pubType, pubYear]);

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return cmsState.members;
    return cmsState.members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.country.toLowerCase().includes(q) ||
        m.focus.toLowerCase().includes(q)
    );
  }, [cmsState.members, memberQuery]);

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const items: { label: string; category: string; href: string }[] = [];
    for (const c of cmsState.countries) {
      if (c.name.toLowerCase().includes(q)) {
        items.push({ label: `${c.name} — ${c.endorsed ? "Endorsed" : "Not yet endorsed"}`, category: "Country", href: "#map" });
      }
    }
    for (const p of INITIAL_PUBLICATIONS) {
      if (p.title.toLowerCase().includes(q) || p.theme.toLowerCase().includes(q)) {
        items.push({ label: p.title, category: "Publication", href: "#publications" });
      }
    }
    for (const l of cmsState.latest) {
      if (l.title.toLowerCase().includes(q)) {
        items.push({ label: l.title, category: l.kind, href: "#latest" });
      }
    }
    for (const g of cmsState.glossary) {
      if (g.term.toLowerCase().includes(q)) {
        items.push({ label: `${g.term}: ${g.shortDef}`, category: "Glossary", href: "#glossary" });
      }
    }
    return items.slice(0, 8);
  }, [globalQuery, cmsState]);

  const activeDecl = DECLARATION_LANGS[declLang];

  return (
    <div dir={siteRtl ? "rtl" : "ltr"} className={siteRtl ? "font-arabic" : ""}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top Tender Prototype Notice Banner */}
      <div className="bg-[#1C2124] text-[#FAF8F4] text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block px-2 py-0.5 rounded bg-[#FFD357] text-[#1C2124] font-extrabold text-[10px] uppercase tracking-wider">
              Tender Prototype
            </span>
            <span>
              Interactive architecture concept for <strong>inew.org</strong> · Prepared by{" "}
              <strong>Husam Jad</strong> (WCAG 2.2 AA · Next.js + Headless CMS)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSiteRtl((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold"
            >
              <Languages className="w-3.5 h-3.5 text-[#FFD357]" />
              {siteRtl ? "Switch to EN (LTR)" : "Preview العربية (RTL)"}
            </button>
            <button
              type="button"
              onClick={() => setCmsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#FFD357] text-[#1C2124] font-bold text-[11px] hover:bg-[#f6c43e] transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5" />
              Staff CMS Studio (Try Editing)
            </button>
          </div>
        </div>
      </div>

      {/* Primary Header */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#1C2124]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-lg bg-[#1C2124] text-[#FFD357] font-extrabold text-sm flex items-center justify-center tracking-tight">
              INEW
            </span>
            <span className="hidden sm:block">
              <span className="block font-bold text-sm text-[#1C2124] leading-none">
                International Network on Explosive Weapons
              </span>
              <span className="block text-[11px] text-[#4B5358] mt-0.5">#StopBombingCivilians</span>
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[#2C3236]">
            <a href="#explainer" className="hover:text-[#0369A1] transition-colors">The Issue</a>
            <a href="#declaration" className="hover:text-[#0369A1] transition-colors">The Declaration</a>
            <a href="#monitor" className="hover:text-[#0369A1] transition-colors">Data & Monitor</a>
            <a href="#publications" className="hover:text-[#0369A1] transition-colors">Resources</a>
            <a href="#latest" className="hover:text-[#0369A1] transition-colors">Latest</a>
            <a href="#about" className="hover:text-[#0369A1] transition-colors">About INEW</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1C2124]/15 bg-white text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
            <a
              href="#take-action"
              className="px-3.5 py-2 rounded-lg bg-[#1C2124] text-white text-xs font-bold hover:bg-[#2C3236] transition-colors"
            >
              Take Action
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* HERO + INSTANT COUNTRY LOOKUP */}
        <section className="py-14 sm:py-20 bg-[#FAF8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF6DC] border border-[#FFD357] text-xs font-bold text-[#1C2124] mb-5">
                  <Globe className="w-3.5 h-3.5 text-[#0369A1]" />
                  {siteRtl
                    ? "معاينة دعم اللغة العربية (RTL) — حماية المدنيين من الأسلحة المتفجرة"
                    : "From political commitment to global implementation"}
                </div>

                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#1C2124] leading-[1.1] tracking-tight">
                  {siteRtl
                    ? "عندما تُقصف المدن والبلدات، 90% من الضحايا هم من المدنيين."
                    : "When towns and cities are bombed, 90% of those killed are civilians."}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#2C3236] leading-relaxed max-w-2xl">
                  Explosive weapons with{" "}
                  <GlossaryTerm termKey="wide area effects" glossary={cmsState.glossary} /> destroy
                  homes, hospitals, and water networks—creating{" "}
                  <GlossaryTerm termKey="reverberating effects" glossary={cmsState.glossary} /> for
                  years afterwards. Hover or focus any underlined term across the site for instant plain-language definitions.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href="#map"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFD357] text-[#1C2124] font-bold text-sm hover:bg-[#f6c43e] transition-colors shadow-xs"
                  >
                    Explore Global Endorsement Map
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setCmsOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#1C2124]/25 bg-white text-[#1C2124] font-bold text-sm hover:bg-[#FFF6DC] transition-colors"
                  >
                    <PenSquare className="w-4 h-4 text-[#0369A1]" />
                    Open Staff CMS Studio
                  </button>
                </div>
              </div>

              {/* Instant Country Lookup Card */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#1C2124]/15 p-6 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-1">
                  Instant Country Lookup (193 UN States)
                </div>
                <h2 className="font-editorial text-2xl font-semibold text-[#1C2124]">
                  Check your country's status
                </h2>
                <p className="text-xs text-[#4B5358] mt-1">
                  Type a state to see Declaration endorsement, implementation steps, Monitor harm data, and active INEW members.
                </p>

                <form onSubmit={handleLookupSubmit} className="mt-4 flex gap-2">
                  <label htmlFor="country-lookup-input" className="sr-only">
                    Country name
                  </label>
                  <input
                    id="country-lookup-input"
                    list="inew-country-list"
                    value={lookupInput}
                    onChange={(e) => {
                      setLookupInput(e.target.value);
                      const exact = cmsState.countries.find(
                        (c) => c.name.toLowerCase() === e.target.value.trim().toLowerCase()
                      );
                      if (exact) {
                        setSelectedCountry(exact);
                        setLookupFallbackName(null);
                      }
                    }}
                    placeholder="e.g. United Kingdom, Palestine, Poland..."
                    className="flex-1 rounded-xl border border-[#1C2124]/25 px-3.5 py-2.5 text-sm bg-[#FAF8F4] focus:bg-white"
                  />
                  <datalist id="inew-country-list">
                    {cmsState.countries.map((c) => (
                      <option key={c.isoNumeric} value={c.name} />
                    ))}
                  </datalist>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#1C2124] text-white text-xs font-bold hover:bg-[#2C3236]"
                  >
                    Check
                  </button>
                </form>

                {/* Quick sample pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["United Kingdom", "Norway", "Palestine", "Poland", "Lebanon", "Ukraine"].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setLookupInput(sample);
                        const found = cmsState.countries.find((c) => c.name === sample);
                        if (found) {
                          setSelectedCountry(found);
                          setLookupFallbackName(null);
                        }
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#FAF8F4] border border-[#1C2124]/12 text-[11px] font-semibold text-[#2C3236] hover:bg-[#FFF6DC]"
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                {/* Live Result Box */}
                <div className="mt-4 rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-4" aria-live="polite">
                  {lookupFallbackName ? (
                    <div>
                      <div className="text-sm font-bold text-[#1C2124]">
                        {lookupFallbackName} — Baseline UN State Profile
                      </div>
                      <p className="mt-1 text-xs text-[#4B5358]">
                        In production, this lookup searches the full 193-state CMS dataset synced with UNODA and Explosive Weapons Monitor. Select one of the 42 preloaded states above or edit via Staff CMS Studio.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-base text-[#1C2124]">{selectedCountry.name}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            selectedCountry.endorsed
                              ? "bg-[#E0F2FE] text-[#0369A1]"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {selectedCountry.endorsed
                            ? `Endorsed (${selectedCountry.endorsedDate || "2022"})`
                            : "Not yet endorsed"}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-[#2C3236] leading-relaxed">
                        {selectedCountry.implementationNote}
                      </p>
                      {selectedCountry.harmRecorded && (
                        <p className="mt-1.5 text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg p-2">
                          <strong>Monitor Harm Record:</strong> {selectedCountry.harmSummary}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#1C2124]/10 text-xs">
                        <span className="text-[#4B5358]">
                          Members: <strong>{selectedCountry.membersActive.length || "Coalition"}</strong>
                        </span>
                        <a href="#take-action" className="font-bold text-[#0369A1] hover:underline">
                          Contact parliamentarian →
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* LIVE MONITOR HEADLINE FIGURES STRIP */}
            <div className="mt-12 rounded-2xl bg-[#1C2124] text-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FFD357]">
                  Explosive Weapons Monitor · Live Headline Figures
                </span>
                <span className="text-[11px] text-[#C6C8C9]">
                  Automated scheduled sync (cached CMS fallback) · Demo prototype counters
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div className="font-editorial text-4xl sm:text-5xl font-semibold text-[#FFD357]">
                    24,800+
                  </div>
                  <div className="mt-1 text-sm text-[#E5E7EB]">
                    Civilians killed or injured in populated areas (sample Monitor period)
                  </div>
                </div>
                <div>
                  <div className="font-editorial text-4xl sm:text-5xl font-semibold text-white">
                    {harmCountriesCount}
                  </div>
                  <div className="mt-1 text-sm text-[#E5E7EB]">
                    Countries & territories with recorded civilian harm
                  </div>
                </div>
                <div>
                  <div className="font-editorial text-4xl sm:text-5xl font-semibold text-[#38BDF8]" aria-live="polite">
                    {liveEndorsedTotal} / 193
                  </div>
                  <div className="mt-1 text-sm text-[#E5E7EB]">
                    States endorsing the Dublin Political Declaration (updates live via CMS Studio)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE WORLD MAP */}
        <WorldMapSection
          countries={cmsState.countries}
          selectedCountryName={selectedCountry.name}
          onSelectCountry={(c) => {
            setSelectedCountry(c);
            setLookupInput(c.name);
            setLookupFallbackName(null);
          }}
          onJumpToAction={(c) => {
            setSelectedCountry(c);
            setLookupInput(c.name);
            document.getElementById("take-action")?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        {/* INTERACTIVE 3-LAYER STREET EXPLAINER */}
        <CityExplainer />

        {/* THE DECLARATION + 6 COMMITMENT AREAS + ARABIC RTL */}
        <section id="declaration" aria-labelledby="decl-heading" className="py-16 sm:py-20 bg-white border-t border-[#1C2124]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
                  Official Languages (Including Arabic RTL) & 6 Commitment Areas
                </p>
                <h2 id="decl-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] tracking-tight">
                  The Declaration, by what it actually asks of you
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Declaration language selector">
                {(Object.keys(DECLARATION_LANGS) as Array<keyof typeof DECLARATION_LANGS>).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={declLang === code}
                    onClick={() => setDeclLang(code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      declLang === code
                        ? "bg-[#1C2124] text-[#FFD357] border-[#1C2124]"
                        : "bg-[#FAF8F4] text-[#1C2124] border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                    }`}
                  >
                    {DECLARATION_LANGS[code].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Multilingual Declaration Text Box */}
            <div
              dir={activeDecl.dir}
              className={`rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-6 sm:p-8 mb-10 ${
                activeDecl.dir === "rtl" ? "font-arabic text-right" : ""
              }`}
            >
              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#1C2124]">
                {activeDecl.heading}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[#2C3236] leading-relaxed">
                {activeDecl.plainSummary}
              </p>
              <div className="mt-4 p-4 rounded-xl bg-white border-s-4 border-[#FFD357]">
                <div className="text-xs font-bold text-[#0369A1] uppercase tracking-wider">
                  {activeDecl.excerptTitle}
                </div>
                <p className="mt-1 text-sm text-[#1C2124] italic leading-relaxed">
                  {activeDecl.excerptBody}
                </p>
              </div>
            </div>

            {/* Six Commitment Area Cards (6-Step Annex A Template) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMMITMENT_AREAS.map((area) => {
                const expanded = openCommitment === area.id;
                return (
                  <div
                    key={area.id}
                    className={`rounded-2xl border transition-all p-5 ${
                      expanded
                        ? "border-[#1C2124] bg-[#FFF6DC]/45 shadow-sm md:col-span-2 lg:col-span-3"
                        : "border-[#1C2124]/15 bg-[#FAF8F4] hover:border-[#1C2124]/35"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenCommitment(expanded ? "" : area.id)}
                      className="w-full text-left flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="text-xs font-extrabold text-[#0369A1] tracking-wider">
                          AREA {area.number}
                        </span>
                        <h3 className="font-editorial text-xl font-semibold text-[#1C2124] mt-0.5">
                          {area.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#4B5358]">{area.summary}</p>
                      </div>
                      <span className="p-1.5 rounded-lg bg-white border border-[#1C2124]/15 shrink-0">
                        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>

                    {expanded && (
                      <div className="mt-5 pt-4 border-t border-[#1C2124]/15 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        <div className="bg-white rounded-xl p-4 border border-[#1C2124]/10">
                          <div className="font-bold text-[#0369A1] mb-1">1. What the Declaration says</div>
                          <p className="text-[#2C3236] leading-relaxed">{area.declarationText}</p>
                          <div className="font-bold text-[#0369A1] mt-3 mb-1">2. What that means in practice</div>
                          <p className="text-[#2C3236] leading-relaxed">{area.inPractice}</p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-[#1C2124]/10">
                          <div className="font-bold text-[#0369A1] mb-1">3. What good implementation looks like</div>
                          <p className="text-[#2C3236] leading-relaxed">{area.goodImplementation}</p>
                          <div className="font-bold text-[#0369A1] mt-3 mb-1">4. State examples & UNODA repository</div>
                          <p className="text-[#2C3236] leading-relaxed">{area.stateExamples}</p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-[#1C2124]/10">
                          <div className="font-bold text-[#0369A1] mb-1">5. How states are doing (Monitor Survey)</div>
                          <p className="text-[#2C3236] leading-relaxed">{area.monitorSurvey}</p>
                          <div className="font-bold text-[#1C2124] mt-3 mb-1">6. What INEW is asking for</div>
                          <p className="text-[#1C2124] font-semibold leading-relaxed">{area.inewAsk}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* EXPLOSIVE WEAPONS MONITOR BRIDGE BLOCK */}
        <section id="monitor" aria-labelledby="monitor-heading" className="py-16 bg-[#1C2124] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFD357] mb-2">
                  INEW's Research Initiative · Direct Bridge Without Content Duplication
                </p>
                <h2 id="monitor-heading" className="font-editorial text-3xl sm:text-4xl font-semibold">
                  Explosive Weapons Monitor
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#C6C8C9] leading-relaxed">
                  Bringing Monitor's civilian-harm evidence and INEW's advocacy together in front of the same reader while keeping canonical URLs on{" "}
                  <span className="text-[#FFD357] font-semibold">explosiveweaponsmonitor.org</span>.
                </p>
              </div>
              <a
                href="https://explosiveweaponsmonitor.org/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFD357] text-[#1C2124] font-bold text-xs hover:bg-[#f6c43e] shrink-0"
              >
                Visit Explosive Weapons Monitor
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: "Civilian Harm Dashboard",
                  desc: "Filterable ACLED & Insecurity Insight incident data across healthcare, education, water, and aid.",
                  href: "https://explosiveweaponsmonitor.org/global-figures/",
                },
                {
                  title: "State Positions Tracker",
                  desc: "Statements and diplomatic positions submitted during Dublin, Oslo, and follow-up conferences.",
                  href: "https://explosiveweaponsmonitor.org/state-positions/",
                },
                {
                  title: "Implementation Tracker",
                  desc: "Annual survey findings measuring state compliance across all six Declaration commitment areas.",
                  href: "https://explosiveweaponsmonitor.org/our-research/",
                },
                {
                  title: "Fragments Research Series",
                  desc: "Short analytical articles on methodology, infrastructure harm, and arms-transfer links.",
                  href: "https://explosiveweaponsmonitor.org/fragments/",
                },
              ].map((card) => (
                <a
                  key={card.title}
                  href={card.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-white group-hover:text-[#FFD357] transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#C6C8C9] leading-relaxed">{card.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#38BDF8]">
                    Open on Monitor <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* UNIFIED LATEST STREAM */}
        <section id="latest" aria-labelledby="latest-heading" className="py-16 sm:py-20 bg-[#FAF8F4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-1">
                  Reverse-Chronological Unified Feed
                </p>
                <h2 id="latest-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124]">
                  One stream, everything in it
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter latest items">
                {["All", "Endorsement", "Data", "Research", "Publication", "News", "Event", "In the media"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={latestFilter === k}
                    onClick={() => setLatestFilter(k)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      latestFilter === k
                        ? "bg-[#1C2124] text-white border-[#1C2124]"
                        : "bg-white text-[#4B5358] border-[#1C2124]/15 hover:border-[#1C2124]/40"
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#1C2124]/10 rounded-2xl border border-[#1C2124]/15 bg-white overflow-hidden">
              {filteredLatest.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target={item.url.startsWith("http") ? "_blank" : undefined}
                  rel={item.url.startsWith("http") ? "noreferrer" : undefined}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 p-5 hover:bg-[#FFF6DC]/50 transition-colors items-center"
                >
                  <div className="md:col-span-2 text-xs font-semibold text-[#4B5358]">{item.date}</div>
                  <div className="md:col-span-2">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.kind === "Endorsement"
                          ? "bg-[#E0F2FE] text-[#0369A1]"
                          : item.kind === "Data"
                          ? "bg-[#FFF6DC] text-[#1C2124] border border-[#FFD357]"
                          : "bg-gray-100 text-[#2C3236]"
                      }`}
                    >
                      {item.kind} · {item.source}
                    </span>
                  </div>
                  <div className="md:col-span-7">
                    <h3 className="font-bold text-sm sm:text-base text-[#1C2124]">{item.title}</h3>
                    <p className="text-xs text-[#4B5358] mt-0.5">{item.summary}</p>
                  </div>
                  <div className="md:col-span-1 text-right text-[#0369A1] font-bold text-sm">→</div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* PUBLICATIONS LIBRARY */}
        <section id="publications" aria-labelledby="pubs-heading" className="py-16 bg-white border-t border-[#1C2124]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-1">
                  Searchable Archive (INEW + Monitor + Members)
                </p>
                <h2 id="pubs-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124]">
                  Publications library
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter publications by theme"
                  value={pubTheme}
                  onChange={(e) => setPubTheme(e.target.value)}
                  className="rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-semibold"
                >
                  <option value="All">All themes</option>
                  <option value="Health">Health</option>
                  <option value="Children">Children</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Victim assistance">Victim assistance</option>
                  <option value="Data">Data</option>
                  <option value="Explosive remnants of war">Explosive remnants of war</option>
                </select>
                <select
                  aria-label="Filter publications by type"
                  value={pubType}
                  onChange={(e) => setPubType(e.target.value)}
                  className="rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-semibold"
                >
                  <option value="All">All types</option>
                  <option value="Report">Report</option>
                  <option value="Briefing">Briefing</option>
                  <option value="Fragments article">Fragments article</option>
                  <option value="Submission">Submission</option>
                </select>
                <select
                  aria-label="Filter publications by year"
                  value={pubYear}
                  onChange={(e) => setPubYear(e.target.value)}
                  className="rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-semibold"
                >
                  <option value="All">All years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPublications.map((pub) => (
                <article key={pub.id} className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded bg-white border border-[#1C2124]/15 text-[#0369A1]">
                        {pub.theme}
                      </span>
                      <span className="text-[#4B5358]">
                        {pub.type} · {pub.year}
                      </span>
                    </div>
                    <h3 className="font-editorial text-lg font-semibold text-[#1C2124] mt-3">
                      {pub.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#4B5358] leading-relaxed">{pub.summary}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#1C2124]/10 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C2124]">{pub.source} · {pub.country}</span>
                    <a
                      href={pub.url}
                      target={pub.url.startsWith("http") ? "_blank" : undefined}
                      rel={pub.url.startsWith("http") ? "noreferrer" : undefined}
                      className="inline-flex items-center gap-1 font-bold text-[#0369A1] hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Read findings
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* GLOSSARY & FAQ */}
        <section id="glossary" aria-labelledby="glossary-heading" className="py-16 bg-[#FAF8F4] border-t border-[#1C2124]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6">
              <h2 id="glossary-heading" className="font-editorial text-3xl font-semibold text-[#1C2124] mb-4">
                Key terms (Glossary)
              </h2>
              <p className="text-xs text-[#4B5358] mb-4">
                Every term below automatically powers hover & keyboard definitions across articles and explainers. Try adding one in the Staff CMS Studio.
              </p>
              <div className="space-y-3">
                {cmsState.glossary.map((g) => (
                  <div key={g.term} className="rounded-xl border border-[#1C2124]/12 bg-white p-4">
                    <div className="flex items-center gap-2 font-bold text-sm text-[#1C2124] capitalize">
                      <BookOpen className="w-4 h-4 text-[#0369A1]" />
                      {g.term}
                    </div>
                    <p className="mt-1 text-xs text-[#4B5358] leading-relaxed">{g.fullDef}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <h2 className="font-editorial text-3xl font-semibold text-[#1C2124] mb-4">
                Frequently asked questions
              </h2>
              <div className="space-y-3">
                {FAQ_ITEMS.map((f, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={f.q} className="rounded-xl border border-[#1C2124]/12 bg-white p-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full text-left flex items-center justify-between gap-2 font-bold text-sm text-[#1C2124]"
                      >
                        {f.q}
                        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>
                      {isOpen && <p className="mt-2.5 text-xs text-[#4B5358] leading-relaxed">{f.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* TAKE ACTION & DYNAMIC PARLIAMENTARY APPEAL */}
        <section id="take-action" aria-labelledby="action-heading" className="py-16 sm:py-20 bg-white border-t border-[#1C2124]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-1">
                Contextual Campaigning
              </p>
              <h2 id="action-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124]">
                Three things you can do
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Dynamic Parliamentary Appeal */}
              <div className="lg:col-span-6 rounded-2xl border-2 border-[#1C2124] bg-[#FFF6DC]/50 p-6">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#FFD357] text-[#1C2124] text-[11px] font-extrabold uppercase">
                  Dynamic Country Action
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[#1C2124] mt-2">
                  Contact your parliamentarian ({selectedCountry.name})
                </h3>
                <p className="mt-2 text-xs text-[#2C3236]">
                  Status pulled automatically from the map dataset:{" "}
                  <strong>
                    {selectedCountry.endorsed
                      ? `${selectedCountry.name} endorsed in ${selectedCountry.endorsedDate || "2022"}`
                      : `${selectedCountry.name} has not yet endorsed the Political Declaration`}
                  </strong>
                  .
                </p>
                <div className="mt-4 rounded-xl bg-white border border-[#1C2124]/15 p-4 text-xs text-[#2C3236] space-y-2">
                  <div className="font-bold text-[#0369A1]">Suggested Parliamentary Question:</div>
                  <p className="italic leading-relaxed">"{selectedCountry.parliamentaryAsk}"</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`Protecting civilians from explosive weapons — ${selectedCountry.name}`)}&body=${encodeURIComponent(selectedCountry.parliamentaryAsk)}`}
                    className="px-4 py-2 rounded-lg bg-[#1C2124] text-white text-xs font-bold hover:bg-[#2C3236]"
                  >
                    Open model letter in email
                  </a>
                  <span className="px-3 py-2 rounded-lg bg-white border border-[#1C2124]/15 text-xs font-semibold">
                    + 5-minute MP briefing PDF
                  </span>
                </div>
              </div>

              {/* Join INEW + Newsletter */}
              <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                <div className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-6">
                  <h3 className="font-editorial text-2xl font-semibold text-[#1C2124]">Join INEW</h3>
                  <p className="mt-1.5 text-xs text-[#4B5358] leading-relaxed">
                    Civil society organisations committed to stopping civilian harm from explosive weapons in populated areas can apply to join our network of ~50 global NGOs.
                  </p>
                  <a href="#about" className="mt-3 inline-block text-xs font-bold text-[#0369A1] hover:underline">
                    Membership criteria & how to apply →
                  </a>
                </div>

                <div className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0369A1] uppercase tracking-wider">
                    <Mail className="w-3.5 h-3.5" />
                    Newsletter (Mailchimp-Connected)
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#1C2124] mt-1">
                    Stay updated on endorsements & Monitor bulletins
                  </h3>
                  {newsletterDone ? (
                    <p className="mt-3 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                      Subscribed (demo)! Production connects directly to INEW's Mailchimp audience with GDPR double opt-in.
                    </p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newsletterEmail.trim()) setNewsletterDone(true);
                      }}
                      className="mt-3 flex gap-2"
                    >
                      <label htmlFor="nl-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        id="nl-email"
                        type="email"
                        required
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="you@organisation.org"
                        className="flex-1 rounded-lg border border-[#1C2124]/25 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#1C2124] text-[#FFD357] font-bold text-xs"
                      >
                        Subscribe
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT INEW: TIMELINE + MEMBER ORGANISATIONS */}
        <section id="about" aria-labelledby="about-heading" className="py-16 sm:py-20 bg-[#FAF8F4] border-t border-[#1C2124]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="about-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] mb-8">
              How we got here & Member organisations
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-12">
              {HISTORY_TIMELINE.map((t) => (
                <div key={t.year} className="rounded-xl border border-[#1C2124]/12 bg-white p-4">
                  <div className="text-xs font-extrabold text-[#0369A1]">{t.year}</div>
                  <h3 className="font-bold text-sm text-[#1C2124] mt-1">{t.title}</h3>
                  <p className="mt-1.5 text-[11px] text-[#4B5358] leading-relaxed">{t.body}</p>
                  <div className="mt-2 text-[10px] font-bold text-[#1C2124]">◆ {t.role}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h3 className="font-editorial text-2xl font-semibold text-[#1C2124]">
                Member organisations ({cmsState.members.length} shown · ~50 globally)
              </h3>
              <input
                type="search"
                aria-label="Search member organisations"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Search member by name, country, or focus..."
                className="w-full sm:w-80 rounded-lg border border-[#1C2124]/20 bg-white px-3.5 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredMembers.map((m) => (
                <a
                  key={m.id}
                  href={m.website}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-[#1C2124]/12 bg-white p-4 hover:border-[#0369A1] transition-colors"
                >
                  <div className="font-bold text-sm text-[#1C2124]">{m.name}</div>
                  <div className="text-[11px] text-[#0369A1] font-semibold mt-0.5">
                    {m.country} · {m.region}
                  </div>
                  <p className="text-[11px] text-[#4B5358] mt-1.5">{m.focus}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="footer" className="bg-[#1C2124] text-[#C6C8C9] py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between gap-8 text-xs">
          <div className="max-w-md">
            <div className="font-bold text-white text-sm">
              International Network on Explosive Weapons (INEW)
            </div>
            <p className="mt-2 leading-relaxed">
              Hosted by Article 36 (UK Company No. 07755941). Interactive Concept Prototype engineered for the 2026–2027 website tender by{" "}
              <strong className="text-[#FFD357]">Husam Jad</strong> (husam.jad@outlook.com).
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-[11px] text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#38BDF8]" />
              WCAG 2.2 AA · UK/EU GDPR · Privacy-Respecting Analytics · 100% Renewable Hosting
            </div>
          </div>

          <div className="flex flex-wrap gap-6 font-semibold text-white">
            <a href="#about" className="hover:text-[#FFD357]">Jobs</a>
            <a href="#footer" className="hover:text-[#FFD357]">Privacy & GDPR</a>
            <a href="#footer" className="hover:text-[#FFD357]">Accessibility Statement (WCAG 2.2 AA)</a>
            <a href="https://podcast.inew.org" target="_blank" rel="noreferrer" className="hover:text-[#FFD357]">
              Podcast
            </a>
            <a href="mailto:info@inew.org" className="hover:text-[#FFD357]">Contact</a>
          </div>
        </div>
      </footer>

      {/* LIGHTWEIGHT GDPR COOKIE CONSENT BANNER */}
      {!cookieDismissed && (
        <div
          role="region"
          aria-label="Privacy and cookie consent"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-40 rounded-2xl bg-[#1C2124] text-white p-4 shadow-2xl border border-white/15 text-xs"
        >
          <div className="font-bold text-[#FFD357] mb-1">Privacy-first analytics (UK/EU GDPR)</div>
          <p className="text-[#D1D5DB] leading-relaxed">
            This platform uses cookieless analytics by default. Essential storage only remembers your Staff CMS Studio edits during testing.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setCookieDismissed(true)}
              className="px-3 py-1.5 rounded-lg bg-[#FFD357] text-[#1C2124] font-bold"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => setCookieDismissed(true)}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-white font-semibold"
            >
              Essential only
            </button>
          </div>
        </div>
      )}

      {/* SITE-WIDE SEARCH MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Site-wide search">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-[#1C2124]/15 overflow-hidden">
            <div className="p-4 border-b border-[#1C2124]/10 flex items-center gap-2">
              <Search className="w-4 h-4 text-[#4B5358]" />
              <input
                type="search"
                autoFocus
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search countries, publications, Monitor items, or glossary..."
                className="flex-1 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 max-h-80 overflow-y-auto divide-y divide-[#1C2124]/10">
              {globalQuery.trim() === "" ? (
                <p className="p-3 text-xs text-[#4B5358]">Type a keyword such as "Palestine", "hospital", "Ukraine", or "wide area".</p>
              ) : globalResults.length === 0 ? (
                <p className="p-3 text-xs text-[#4B5358]">No matching items in prototype dataset.</p>
              ) : (
                globalResults.map((r, i) => (
                  <a
                    key={i}
                    href={r.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between gap-3 p-3 hover:bg-[#FFF6DC] rounded-lg text-xs"
                  >
                    <span className="font-semibold text-[#1C2124]">{r.label}</span>
                    <span className="px-2 py-0.5 rounded bg-[#FAF8F4] border border-[#1C2124]/15 text-[10px] font-bold text-[#0369A1] shrink-0">
                      {r.category}
                    </span>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ZERO-CODE STAFF CMS STUDIO DRAWER */}
      <CmsStudioDrawer
        open={cmsOpen}
        onClose={() => setCmsOpen(false)}
        countries={cmsState.countries}
        onSaveCountry={handleSaveCountry}
        onPublishLatest={(item) =>
          setCmsState((prev) => ({ ...prev, latest: [item, ...prev.latest] }))
        }
        onAddMember={(member) =>
          setCmsState((prev) => ({ ...prev, members: [member, ...prev.members] }))
        }
        onAddGlossary={(entry) =>
          setCmsState((prev) => ({ ...prev, glossary: [entry, ...prev.glossary] }))
        }
        onResetDemo={() => {
          const fresh: StoredState = {
            countries: INITIAL_COUNTRIES,
            latest: INITIAL_LATEST,
            members: INITIAL_MEMBERS,
            glossary: INITIAL_GLOSSARY,
          };
          setCmsState(fresh);
          setSelectedCountry(INITIAL_COUNTRIES[2]);
          setLookupInput("United Kingdom");
        }}
      />
    </div>
  );
}
