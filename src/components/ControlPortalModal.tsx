import { useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Download,
  Globe2,
  LogOut,
  Megaphone,
  RefreshCw,
  RotateCcw,
  Shield,
  Users,
  X,
} from "lucide-react";
import type { CountryRecord, GlossaryEntry, LatestItem, MemberOrg } from "../data/inewData";
import { DEMO_USERS, type PortalRole, type PortalUser } from "./PortalLoginModal";

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: PortalRole;
  action: string;
}

interface ControlPortalModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: PortalUser;
  onSwitchUser: (u: PortalUser) => void;
  onSignOut: () => void;
  countries: CountryRecord[];
  onSaveCountry: (updated: CountryRecord, announceInLatest: boolean) => void;
  monitorFigures: { civiliansHarmed: string; countriesWithHarm: number };
  onUpdateMonitorFigures: (next: { civiliansHarmed: string; countriesWithHarm: number }) => void;
  onPublishLatest: (item: LatestItem) => void;
  onAddMember: (member: MemberOrg) => void;
  onAddGlossary: (entry: GlossaryEntry) => void;
  auditLog: AuditEntry[];
  onExportJson: () => void;
  onResetDemo: () => void;
}

export function ControlPortalModal({
  open,
  onClose,
  currentUser,
  onSwitchUser,
  onSignOut,
  countries,
  onSaveCountry,
  monitorFigures,
  onUpdateMonitorFigures,
  onPublishLatest,
  onAddMember,
  onAddGlossary,
  auditLog,
  onExportJson,
  onResetDemo,
}: ControlPortalModalProps) {
  const [tab, setTab] = useState<"endorsements" | "monitor" | "campaigns" | "members" | "audit">("endorsements");
  const [toast, setToast] = useState<string | null>(null);

  // Country form
  const [selectedIso, setSelectedIso] = useState<string>(countries[11]?.isoNumeric || "616");
  const targetCountry = countries.find((c) => c.isoNumeric === selectedIso) || countries[0];
  const [endorsed, setEndorsed] = useState<boolean>(targetCountry.endorsed);
  const [endorsedDate, setEndorsedDate] = useState<string>(targetCountry.endorsedDate || "2026-12");
  const [implSteps, setImplSteps] = useState<boolean>(targetCountry.implementationSteps);
  const [implNote, setImplNote] = useState<string>(targetCountry.implementationNote);
  const [harmRec, setHarmRec] = useState<boolean>(targetCountry.harmRecorded);
  const [announceLatest, setAnnounceLatest] = useState<boolean>(true);

  // Monitor KPI form
  const [civStr, setCivStr] = useState(monitorFigures.civiliansHarmed);
  const [harmCountriesInput, setHarmCountriesInput] = useState(String(monitorFigures.countriesWithHarm));

  // Campaign / Content form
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

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="control-portal-title"
    >
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Top Portal Header */}
        <div className="p-5 bg-[#1C2124] text-white sticky top-0 z-10 border-b border-white/10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded bg-[#FFD357] text-[#1C2124] text-[10px] font-extrabold uppercase">
                  {currentUser.roleLabel}
                </span>
                <span className="text-[11px] text-[#38BDF8] font-semibold">
                  Signed in as {currentUser.name}
                </span>
              </div>
              <h2 id="control-portal-title" className="font-editorial text-2xl font-semibold">
                INEW Role-Based Control Portals
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close control portals"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Instant Role Switcher (SHAT-style multi-workspace switcher) */}
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-[#C6C8C9] mr-1">Switch Workspace:</span>
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  onSwitchUser(u);
                  if (u.role === "researcher") setTab("monitor");
                  else if (u.role === "campaigns") setTab("campaigns");
                  else if (u.role === "member") setTab("members");
                  else setTab("endorsements");
                  notify(`Switched workspace to ${u.roleLabel}`);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                  currentUser.role === u.role
                    ? "bg-[#FFD357] text-[#1C2124]"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {u.role.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="px-5 py-3 border-b border-[#1C2124]/10 flex flex-wrap gap-1.5 bg-[#FAF8F4]">
          {[
            { id: "endorsements", label: "Endorsements & Map", icon: Globe2 },
            { id: "monitor", label: "Monitor Sync", icon: Activity },
            { id: "campaigns", label: "News & Campaigns", icon: Megaphone },
            { id: "members", label: "Members Portal", icon: Users },
            { id: "audit", label: "Glossary, Audit & Export", icon: Shield },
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
          {tab === "endorsements" && (
            <form
              onSubmit={(e) => {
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
                notify(`Saved ${targetCountry.name} — 3D Globe, 2D Map & Lookup updated live!`);
              }}
              className="space-y-4"
            >
              <div className="p-3 rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-xs text-[#1C2124]">
                <strong>Admin / Secretariat Workspace:</strong> Pick a non-endorsing state (e.g. <em>Poland</em> or <em>Lebanon</em>), tick <strong>Endorsed</strong>, and save—the 3D Globe, Donut KPIs, and Latest feed update immediately.
              </div>
              <div>
                <label htmlFor="cp-country" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Target State
                </label>
                <select
                  id="cp-country"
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
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={endorsed} onChange={(e) => setEndorsed(e.target.checked)} className="w-4 h-4 accent-[#0369A1]" />
                  Endorsed Declaration
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={implSteps} onChange={(e) => setImplSteps(e.target.checked)} className="w-4 h-4 accent-[#15803D]" />
                  Implementation Steps Taken
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={harmRec} onChange={(e) => setHarmRec(e.target.checked)} className="w-4 h-4 accent-[#DC2626]" />
                  Harm Recorded (Monitor)
                </label>
                <div>
                  <label htmlFor="cp-date" className="block text-[11px] font-bold text-[#4B5358] mb-1">
                    Endorsement Month (YYYY-MM)
                  </label>
                  <input
                    id="cp-date"
                    type="text"
                    value={endorsedDate}
                    disabled={!endorsed}
                    onChange={(e) => setEndorsedDate(e.target.value)}
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-1.5 text-sm disabled:opacity-50"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cp-note" className="block text-xs font-bold text-[#1C2124] mb-1">
                  State Position / Implementation Note
                </label>
                <textarea
                  id="cp-note"
                  rows={3}
                  value={implNote}
                  onChange={(e) => setImplNote(e.target.value)}
                  className="w-full rounded-lg border border-[#1C2124]/25 p-3 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#4B5358] cursor-pointer">
                <input type="checkbox" checked={announceLatest} onChange={(e) => setAnnounceLatest(e.target.checked)} className="accent-[#1C2124]" />
                Auto-publish endorsement card to Latest stream
              </label>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm hover:bg-[#2C3236]">
                Publish Country Update Live
              </button>
            </form>
          )}

          {tab === "monitor" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateMonitorFigures({
                  civiliansHarmed: civStr.trim() || "24,800+",
                  countriesWithHarm: Math.max(1, Number(harmCountriesInput) || 34),
                });
                notify("Homepage Monitor Headline Figures updated live!");
              }}
              className="space-y-4"
            >
              <div className="p-3 rounded-xl bg-[#E0F2FE] border border-[#0369A1]/30 text-xs text-[#1C2124]">
                <strong>Monitor Researcher Portal:</strong> Demonstrates automated sync with <code>explosiveweaponsmonitor.org</code> plus instant manual override in case upstream endpoints change.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mon-civ" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Civilians Harmed (Homepage Figure 1)
                  </label>
                  <input
                    id="mon-civ"
                    type="text"
                    value={civStr}
                    onChange={(e) => setCivStr(e.target.value)}
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="mon-cnt" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Countries with Harm Recorded (Figure 2)
                  </label>
                  <input
                    id="mon-cnt"
                    type="number"
                    value={harmCountriesInput}
                    onChange={(e) => setHarmCountriesInput(e.target.value)}
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCivStr("25,420+");
                    setHarmCountriesInput("35");
                    onUpdateMonitorFigures({ civiliansHarmed: "25,420+", countriesWithHarm: 35 });
                    notify("Synced latest figures from Monitor cache!");
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0369A1] text-[#0369A1] font-bold text-xs hover:bg-[#E0F2FE]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Simulate API Sync
                </button>
                <button type="submit" className="flex-1 py-2.5 px-4 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-xs">
                  Save Monitor Figures
                </button>
              </div>
            </form>
          )}

          {tab === "campaigns" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!postTitle.trim()) return;
                onPublishLatest({
                  id: `lat-${Date.now()}`,
                  date: "07 Dec 2026",
                  isoDate: "2026-12-07",
                  kind: postKind,
                  title: postTitle.trim(),
                  summary: postSummary.trim() || `Published by ${currentUser.name} via Control Portal.`,
                  source: currentUser.role === "member" ? "Member" : currentUser.role === "researcher" ? "EWM" : "INEW",
                  url: "#latest",
                });
                setPostTitle("");
                setPostSummary("");
                notify(`Published "${postKind}" to the unified Latest stream!`);
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="cp-kind" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Stream Category
                </label>
                <select
                  id="cp-kind"
                  value={postKind}
                  onChange={(e) => setPostKind(e.target.value as LatestItem["kind"])}
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm bg-white"
                >
                  <option value="News">News / Statement</option>
                  <option value="Publication">Publication / Report</option>
                  <option value="Event">Event</option>
                  <option value="Data">Data Bulletin</option>
                  <option value="Endorsement">Endorsement</option>
                </select>
              </div>
              <div>
                <label htmlFor="cp-title" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Title
                </label>
                <input
                  id="cp-title"
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. INEW Parliamentary Briefing Published"
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cp-summary" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Summary
                </label>
                <textarea
                  id="cp-summary"
                  rows={3}
                  value={postSummary}
                  onChange={(e) => setPostSummary(e.target.value)}
                  className="w-full rounded-lg border border-[#1C2124]/25 p-3 text-sm"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm">
                Publish Item to Latest Stream
              </button>
            </form>
          )}

          {tab === "members" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!memName.trim() || !memCountry.trim()) return;
                onAddMember({
                  id: `m-${Date.now()}`,
                  name: memName.trim(),
                  country: memCountry.trim(),
                  region: memRegion,
                  focus: memFocus.trim() || "Civilian protection & humanitarian advocacy",
                  website: "https://www.inew.org",
                });
                setMemName("");
                setMemCountry("");
                setMemFocus("");
                notify("Member organisation added to live directory!");
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="m-name" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Organisation Name
                </label>
                <input
                  id="m-name"
                  type="text"
                  required
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  placeholder="e.g. Geneva Protection Network"
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="m-cnt" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Country
                  </label>
                  <input
                    id="m-cnt"
                    type="text"
                    required
                    value={memCountry}
                    onChange={(e) => setMemCountry(e.target.value)}
                    placeholder="Switzerland"
                    className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-reg" className="block text-xs font-bold text-[#1C2124] mb-1">
                    Region
                  </label>
                  <select
                    id="m-reg"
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
                <label htmlFor="m-foc" className="block text-xs font-bold text-[#1C2124] mb-1">
                  Focus Area
                </label>
                <input
                  id="m-foc"
                  type="text"
                  value={memFocus}
                  onChange={(e) => setMemFocus(e.target.value)}
                  placeholder="Victim assistance, clearance, advocacy..."
                  className="w-full rounded-lg border border-[#1C2124]/25 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-[#1C2124] text-[#FFD357] font-bold text-sm">
                Register Member Organisation
              </button>
            </form>
          )}

          {tab === "audit" && (
            <div className="space-y-6">
              {/* Quick Add Glossary */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!gTerm.trim() || !gShort.trim()) return;
                  onAddGlossary({
                    term: gTerm.trim(),
                    shortDef: gShort.trim(),
                    fullDef: gShort.trim(),
                  });
                  setGTerm("");
                  setGShort("");
                  notify("Added new glossary hover term!");
                }}
                className="space-y-2.5 p-4 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4]"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1C2124]">
                  <BookOpen className="w-3.5 h-3.5 text-[#0369A1]" />
                  Add Glossary Term
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={gTerm}
                    onChange={(e) => setGTerm(e.target.value)}
                    placeholder="Term (e.g. indirect fire)"
                    className="rounded-lg border border-[#1C2124]/25 px-3 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={gShort}
                    onChange={(e) => setGShort(e.target.value)}
                    placeholder="Plain-language definition"
                    className="rounded-lg border border-[#1C2124]/25 px-3 py-1.5 text-xs bg-white"
                  />
                </div>
                <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-[#1C2124] text-[#FFD357] text-xs font-bold">
                  Add Glossary Term
                </button>
              </form>

              {/* Exportable Backup (Article 36 Portability) */}
              <div className="p-4 rounded-xl border border-[#1C2124]/15 bg-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[#1C2124]">Article 36 Data Portability Export</div>
                  <div className="text-[11px] text-[#4B5358]">
                    Download a complete JSON export of countries, latest posts, members, glossary, and audit logs.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onExportJson();
                    notify("Downloaded full JSON backup archive!");
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0369A1] text-white text-xs font-bold hover:bg-[#025684]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export JSON Archive
                </button>
              </div>

              {/* Immutable Session Audit Log */}
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1] mb-2">
                  Immutable Portal Audit Trail ({auditLog.length} events)
                </div>
                <div className="rounded-xl border border-[#1C2124]/15 divide-y divide-[#1C2124]/10 max-h-56 overflow-y-auto bg-white">
                  {auditLog.length === 0 ? (
                    <div className="p-3 text-xs text-[#4B5358]">No changes logged yet in this session.</div>
                  ) : (
                    auditLog.map((ev) => (
                      <div key={ev.id} className="p-3 text-xs flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#1C2124]">{ev.action}</span>
                          <div className="text-[11px] text-[#4B5358]">
                            Actor: {ev.actor} ({ev.role})
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-[#4B5358] shrink-0">{ev.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#1C2124]/10 bg-[#FAF8F4] flex items-center justify-between text-xs">
          <span className="text-[#4B5358]">Persisted locally · Zero-lock-in portable state</span>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              notify("Demo workspace reset to defaults.");
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1C2124]/20 bg-white font-semibold text-[#1C2124] hover:bg-gray-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
}
