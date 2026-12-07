import { useState } from "react";
import { CheckCircle2, Globe2, Newspaper, RotateCcw, Users, BookOpen, X } from "lucide-react";
import type { CountryRecord, GlossaryEntry, LatestItem, MemberOrg } from "../data/inewData";

interface CmsStudioDrawerProps {
  open: boolean;
  onClose: () => void;
  countries: CountryRecord[];
  onSaveCountry: (updated: CountryRecord, announceInLatest: boolean) => void;
  onPublishLatest: (item: LatestItem) => void;
  onAddMember: (member: MemberOrg) => void;
  onAddGlossary: (entry: GlossaryEntry) => void;
  onResetDemo: () => void;
}

export function CmsStudioDrawer({
  open,
  onClose,
  countries,
  onSaveCountry,
  onPublishLatest,
  onAddMember,
  onAddGlossary,
  onResetDemo,
}: CmsStudioDrawerProps) {
  const [tab, setTab] = useState<"countries" | "content" | "members" | "glossary">("countries");
  const [toast, setToast] = useState<string | null>(null);

  // Country form
  const [selectedIso, setSelectedIso] = useState<string>(countries[11]?.isoNumeric || "616"); // Poland (not yet endorsed)
  const targetCountry = countries.find((c) => c.isoNumeric === selectedIso) || countries[0];
  const [endorsed, setEndorsed] = useState<boolean>(targetCountry.endorsed);
  const [endorsedDate, setEndorsedDate] = useState<string>(targetCountry.endorsedDate || "2026-12");
  const [implSteps, setImplSteps] = useState<boolean>(targetCountry.implementationSteps);
  const [implNote, setImplNote] = useState<string>(targetCountry.implementationNote);
  const [harmRec, setHarmRec] = useState<boolean>(targetCountry.harmRecorded);
  const [announceLatest, setAnnounceLatest] = useState<boolean>(true);

  // Content form
  const [postKind, setPostKind] = useState<LatestItem["kind"]>("News");
  const [postTitle, setPostTitle] = useState("");
  const [postSummary, setPostSummary] = useState("");

  // Member form
  const [memName, setMemName] = useState("");
  const [memCountry, setMemCountry] = useState("");
  const [memRegion, setMemRegion] = useState("Europe");
  const [memFocus, setMemFocus] = useState("");

  // Glossary form
  const [gTerm, setGTerm] = useState("");
  const [gShort, setGShort] = useState("");
  const [gFull, setGFull] = useState("");

  if (!open) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const handleSelectIso = (iso: string) => {
    setSelectedIso(iso);
    const c = countries.find((x) => x.isoNumeric === iso);
    if (c) {
      setEndorsed(c.endorsed);
      setEndorsedDate(c.endorsedDate || "2026-12");
      setImplSteps(c.implementationSteps);
      setImplNote(c.implementationNote);
      setHarmRec(c.harmRecorded);
    }
  };

  const submitCountry = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CountryRecord = {
      ...targetCountry,
      endorsed,
      endorsedDate: endorsed ? endorsedDate || "2026-12" : "",
      implementationSteps: implSteps,
      implementationNote: implNote.trim() || targetCountry.implementationNote,
      harmRecorded: harmRec,
    };
    onSaveCountry(updated, announceLatest && endorsed && !targetCountry.endorsed);
    notify(`Published update for ${targetCountry.name} — Map, Lookup & KPIs updated live!`);
  };

  const submitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) return;
    onPublishLatest({
      id: `lat-${Date.now()}`,
      date: "07 Dec 2026",
      isoDate: "2026-12-07",
      kind: postKind,
      title: postTitle.trim(),
      summary: postSummary.trim() || "Published directly from INEW Staff CMS Studio without developer assistance.",
      source: "INEW",
      url: "#latest",
    });
    setPostTitle("");
    setPostSummary("");
    notify(`Published "${postKind}" item to the Latest stream!`);
  };

  const submitMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memName.trim() || !memCountry.trim()) return;
    onAddMember({
      id: `m-${Date.now()}`,
      name: memName.trim(),
      country: memCountry.trim(),
      region: memRegion,
      focus: memFocus.trim() || "Civilian protection & advocacy",
      website: "https://www.inew.org",
    });
    setMemName("");
    setMemCountry("");
    setMemFocus("");
    notify("Added member organisation to directory & updated member count!");
  };

  const submitGlossary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gTerm.trim() || !gShort.trim()) return;
    onAddGlossary({
      term: gTerm.trim(),
      shortDef: gShort.trim(),
      fullDef: gFull.trim() || gShort.trim(),
    });
    setGTerm("");
    setGShort("");
    setGFull("");
    notify("Added new glossary entry!");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" role="dialog" aria-modal="true" aria-labelledby="cms-studio-title">
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="p-5 bg-[#1C2124] text-white flex items-start justify-between gap-4 sticky top-0 z-10">
          <div>
            <span className="inline-block px-2 py-0.5 rounded bg-[#FFD357] text-[#1C2124] text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
              Zero-Code Editorial Mode
            </span>
            <h2 id="cms-studio-title" className="font-editorial text-2xl font-semibold">
              INEW Staff CMS Studio
            </h2>
            <p className="text-xs text-[#C6C8C9] mt-0.5">
              Any staff member can update endorsements, news, publications, members, or glossary in seconds—no technical help required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Staff CMS Studio"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio tabs */}
        <div className="px-5 pt-4 pb-2 border-b border-[#1C2124]/10 flex flex-wrap gap-1.5 bg-[#FAF8F4]">
          {[
            { id: "countries", label: "Endorsements", icon: Globe2 },
            { id: "content", label: "News / Pubs", icon: Newspaper },
            { id: "members", label: "Members", icon: Users },
            { id: "glossary", label: "Glossary", icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                  active ? "bg-[#1C2124] text-white" : "bg-white text-[#1C2124] border border-[#1C2124]/15 hover:bg-[#FFF6DC]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {toast && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2" role="status">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            {toast}
          </div>
        )}

        <div className="p-5 flex-1">
          {tab === "countries" && (
            <form onSubmit={submitCountry} className="space-y-4">
              <div className="p-3 rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-xs text-[#1C2124]">
                <strong>Try it live:</strong> Select a non-endorsing state (e.g. <em>Poland</em> or <em>Lebanon</em>), tick <strong>Endorsed</strong>, and save. Watch the Map, Donut KPIs, Hero counter, and Latest stream update immediately!
              </div>

              <div>
                <label htmlFor="cms-country" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Select Country
                </label>
                <select
                  id="cms-country"
                  value={selectedIso}
                  onChange={(e) => handleSelectIso(e.target.value)}
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm bg-white"
                >
                  {countries.map((c) => (
                    <option key={c.isoNumeric} value={c.isoNumeric}>
                      {c.name} ({c.endorsed ? "Endorsed" : "Not yet endorsed"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={endorsed}
                    onChange={(e) => setEndorsed(e.target.checked)}
                    className="w-4 h-4 accent-[#0369A1]"
                  />
                  Endorsed Declaration
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={implSteps}
                    onChange={(e) => setImplSteps(e.target.checked)}
                    className="w-4 h-4 accent-[#15803D]"
                  />
                  Implementation Steps Taken
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={harmRec}
                    onChange={(e) => setHarmRec(e.target.checked)}
                    className="w-4 h-4 accent-[#DC2626]"
                  />
                  Harm Recorded (Monitor)
                </label>
                <div>
                  <label htmlFor="cms-date" className="block text-[11px] font-bold text-[#4B5358] mb-1">
                    Endorsement Month (YYYY-MM)
                  </label>
                  <input
                    id="cms-date"
                    type="text"
                    value={endorsedDate}
                    onChange={(e) => setEndorsedDate(e.target.value)}
                    disabled={!endorsed}
                    placeholder="2026-12"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-1.5 text-sm disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cms-note" className="block text-xs font-bold text-[#1C2124] mb-1">
                  State Implementation / Position Summary
                </label>
                <textarea
                  id="cms-note"
                  rows={3}
                  value={implNote}
                  onChange={(e) => setImplNote(e.target.value)}
                  className="w-full rounded-lg border border-[#1C2124]/25 p-3 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4B5358] cursor-pointer">
                <input
                  type="checkbox"
                  checked={announceLatest}
                  onChange={(e) => setAnnounceLatest(e.target.checked)}
                  className="accent-[#1C2124]"
                />
                Automatically publish an "Endorsement" card to the Latest feed when newly endorsed
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236] transition-colors"
              >
                Save & Publish Country Update
              </button>
            </form>
          )}

          {tab === "content" && (
            <form onSubmit={submitPost} className="space-y-4">
              <div>
                <label htmlFor="cms-kind" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Content Type
                </label>
                <select
                  id="cms-kind"
                  value={postKind}
                  onChange={(e) => setPostKind(e.target.value as LatestItem["kind"])}
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm bg-white"
                >
                  <option value="News">News / Statement</option>
                  <option value="Publication">Publication / Report</option>
                  <option value="Event">Event</option>
                  <option value="Endorsement">Endorsement</option>
                  <option value="Data">Data Bulletin</option>
                </select>
              </div>
              <div>
                <label htmlFor="cms-title" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Headline / Title
                </label>
                <input
                  id="cms-title"
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. INEW Welcomes New National Implementation Submission"
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-summary" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Plain-language Summary
                </label>
                <textarea
                  id="cms-summary"
                  rows={3}
                  value={postSummary}
                  onChange={(e) => setPostSummary(e.target.value)}
                  placeholder="Short summary for journalists, diplomats, and public visitors..."
                  className="w-full rounded-lg border border-[#1C2124]/25 p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236]"
              >
                Publish to Latest Stream
              </button>
            </form>
          )}

          {tab === "members" && (
            <form onSubmit={submitMember} className="space-y-4">
              <div>
                <label htmlFor="mem-name" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Organisation Name
                </label>
                <input
                  id="mem-name"
                  type="text"
                  required
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  placeholder="e.g. Geneva Peace & Protection Initiative"
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mem-country" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Country
                  </label>
                  <input
                    id="mem-country"
                    type="text"
                    required
                    value={memCountry}
                    onChange={(e) => setMemCountry(e.target.value)}
                    placeholder="Switzerland"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="mem-region" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Region
                  </label>
                  <select
                    id="mem-region"
                    value={memRegion}
                    onChange={(e) => setMemRegion(e.target.value)}
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm bg-white"
                  >
                    <option>Europe</option>
                    <option>MENA</option>
                    <option>Americas</option>
                    <option>Africa</option>
                    <option>Asia-Pacific</option>
                    <option>Global</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="mem-focus" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Area of Work
                </label>
                <input
                  id="mem-focus"
                  type="text"
                  value={memFocus}
                  onChange={(e) => setMemFocus(e.target.value)}
                  placeholder="Victim assistance, clearance, advocacy..."
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236]"
              >
                Add Member Organisation
              </button>
            </form>
          )}

          {tab === "glossary" && (
            <form onSubmit={submitGlossary} className="space-y-4">
              <div>
                <label htmlFor="g-term" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Term
                </label>
                <input
                  id="g-term"
                  type="text"
                  required
                  value={gTerm}
                  onChange={(e) => setGTerm(e.target.value)}
                  placeholder="e.g. indirect fire"
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="g-short" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Short Hover Definition
                </label>
                <input
                  id="g-short"
                  type="text"
                  required
                  value={gShort}
                  onChange={(e) => setGShort(e.target.value)}
                  placeholder="1-sentence definition shown on hover/focus..."
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="g-full" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Full Glossary Explanation
                </label>
                <textarea
                  id="g-full"
                  rows={3}
                  value={gFull}
                  onChange={(e) => setGFull(e.target.value)}
                  className="w-full rounded-lg border border-[#1C2124]/25 p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236]"
              >
                Save Glossary Term
              </button>
            </form>
          )}
        </div>

        <div className="p-4 border-t border-[#1C2124]/10 bg-[#FAF8F4] flex items-center justify-between text-xs">
          <span className="text-[#4B5358]">Edits persist locally in browser storage</span>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              notify("Demo data reset to initial state.");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1C2124]/20 bg-white font-semibold text-[#1C2124] hover:bg-gray-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
