import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe2,
  RefreshCw,
  Save,
  Search,
  Upload,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { KpiCard } from "../../components/ui/KpiCard";
import { formatDateTime } from "../../utils/date";
import {
  downloadCountriesCsv,
  parseCountriesCsvOrJson,
  type ParsedCountryImportRow,
} from "../../utils/export";
import { PortalHero, RestrictedNotice } from "./portalShared";

export default function EndorsementsMonitorPage() {
  const { can } = useAuth();
  const {
    cmsState,
    resetCounter,
    endorsedCountriesCount,
    totalStatesCount,
    endorsedStatesPct,
    endorsedPopulationPct,
    harmRecordedCount,
    updateCountry,
    bulkImportCountries,
    updateMonitorFigures,
    syncMonitorFromEwm,
  } = useCms();
  const { locale, pack } = useI18n();
  const { navigate } = useRouter();

  const canEditCountries = can("edit_endorsements");
  const canSyncMonitor = can("sync_monitor");

  const [countrySearch, setCountrySearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "endorsed" | "not_endorsed" | "harm">("all");
  const [selectedIso, setSelectedIso] = useState<string>(
    cmsState.countries[0]?.isoNumeric ?? "372"
  );

  const selectedCountry = useMemo(
    () =>
      cmsState.countries.find((c) => c.isoNumeric === selectedIso) ??
      cmsState.countries[0],
    [cmsState.countries, selectedIso]
  );

  // Country form state
  const [endorsed, setEndorsed] = useState(selectedCountry?.endorsed ?? false);
  const [endorsedDate, setEndorsedDate] = useState(selectedCountry?.endorsedDate ?? "");
  const [implSteps, setImplSteps] = useState(selectedCountry?.implementationSteps ?? false);
  const [implNote, setImplNote] = useState(selectedCountry?.implementationNote ?? "");
  const [harmRec, setHarmRec] = useState(selectedCountry?.harmRecorded ?? false);
  const [harmSummary, setHarmSummary] = useState(selectedCountry?.harmSummary ?? "");
  const [parlAsk, setParlAsk] = useState(selectedCountry?.parliamentaryAsk ?? "");
  const [bulkRaw, setBulkRaw] = useState("");
  const [bulkRows, setBulkRows] = useState<ParsedCountryImportRow[]>([]);

  // Monitor KPI form state
  const [periodLabel, setPeriodLabel] = useState(cmsState.monitorFigures.periodLabel);
  const [civStr, setCivStr] = useState(cmsState.monitorFigures.civilianCasualtiesStr);
  const [fatalitiesCount, setFatalitiesCount] = useState(
    String(cmsState.monitorFigures.fatalitiesCount)
  );
  const [incidentsCount, setIncidentsCount] = useState(
    String(cmsState.monitorFigures.incidentsCount)
  );
  const [harmCountriesCount, setHarmCountriesCount] = useState(
    String(cmsState.monitorFigures.harmCountriesCount)
  );
  const [infraCount, setInfraCount] = useState(
    String(cmsState.monitorFigures.infrastructureIncidentsCount)
  );

  // Sync country inputs whenever selected country OR resetCounter OR underlying store changes
  useEffect(() => {
    if (!selectedCountry) return;
    setEndorsed(selectedCountry.endorsed);
    setEndorsedDate(selectedCountry.endorsedDate || "2026-12");
    setImplSteps(selectedCountry.implementationSteps);
    setImplNote(selectedCountry.implementationNote);
    setHarmRec(selectedCountry.harmRecorded);
    setHarmSummary(selectedCountry.harmSummary);
    setParlAsk(selectedCountry.parliamentaryAsk);
  }, [selectedCountry, resetCounter]);

  // Sync monitor KPI inputs on monitorFigures change or resetCounter
  useEffect(() => {
    setPeriodLabel(cmsState.monitorFigures.periodLabel);
    setCivStr(cmsState.monitorFigures.civilianCasualtiesStr);
    setFatalitiesCount(String(cmsState.monitorFigures.fatalitiesCount));
    setIncidentsCount(String(cmsState.monitorFigures.incidentsCount));
    setHarmCountriesCount(String(cmsState.monitorFigures.harmCountriesCount));
    setInfraCount(String(cmsState.monitorFigures.infrastructureIncidentsCount));
  }, [cmsState.monitorFigures, resetCounter]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return cmsState.countries.filter((c) => {
      if (statusFilter === "endorsed" && !c.endorsed) return false;
      if (statusFilter === "not_endorsed" && c.endorsed) return false;
      if (statusFilter === "harm" && !c.harmRecorded) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.region?.toLowerCase().includes(q) ?? false) ||
        c.isoNumeric.includes(q)
      );
    });
  }, [cmsState.countries, countrySearch, statusFilter]);

  const handleSaveCountry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCountries || !selectedCountry) return;
    updateCountry(selectedCountry.isoNumeric, {
      endorsed,
      endorsedDate: endorsed ? endorsedDate.trim() || "2026-12" : "",
      implementationSteps: implSteps,
      implementationNote: implNote.trim(),
      harmRecorded: harmRec,
      harmSummary: harmSummary.trim(),
      parliamentaryAsk: parlAsk.trim(),
    });
  };

  const handleSaveMonitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSyncMonitor) return;
    updateMonitorFigures({
      periodLabel: periodLabel.trim() || "Q2 2026",
      civilianCasualtiesStr: civStr.trim() || "5,008 incidents",
      fatalitiesCount: Number(fatalitiesCount) || 5245,
      incidentsCount: Number(incidentsCount) || 5008,
      harmCountriesCount: Number(harmCountriesCount) || 54,
      infrastructureIncidentsCount: Number(infraCount) || 1432,
    });
  };

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="193+ State Dataset & EWM Sync"
        title={pack.portal.navEndorsements}
        subtitle="Manage UNODA Political Declaration endorsements, implementation notes, civilian harm flags, and Explosive Weapons Monitor headline KPIs."
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate("/map")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-3.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span>View /map Live</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/monitor")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <span>Monitor Hub</span>
              <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </>
        }
      />

      {!canEditCountries && !canSyncMonitor && (
        <RestrictedNotice
          requiredRoles="Super Admin, Monitor Researcher"
          message="Endorsement state mutations and Monitor KPI sync are restricted to Admin and Monitor Researchers."
        />
      )}

      {/* Live Map / Monitor Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Endorsing States"
          value={endorsedCountriesCount}
          badge={`${endorsedStatesPct}% of ${totalStatesCount}`}
          accent="sky"
        />
        <KpiCard
          label="Population Covered"
          value={`${endorsedPopulationPct}%`}
          sublabel="Population-weighted across endorsing states"
          accent="emerald"
        />
        <KpiCard
          label="Harm Recorded States"
          value={harmRecordedCount}
          sublabel={`EWM ${cmsState.monitorFigures.periodLabel} baseline`}
          accent="red"
        />
        <KpiCard
          label="EWM Incidents"
          value={cmsState.monitorFigures.incidentsCount.toLocaleString()}
          badge={cmsState.monitorFigures.periodLabel}
          sublabel={`${cmsState.monitorFigures.fatalitiesCount.toLocaleString()} fatalities`}
          accent="yellow"
        />
      </div>

      {/* Explosive Weapons Monitor Sync Panel */}
      <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Explosive Weapons Monitor Sync (explosiveweaponsmonitor.org)
              </h2>
            </div>
            <p className="text-xs text-[#4B5358] mt-0.5">
              Last synced: {formatDateTime(cmsState.monitorFigures.lastSyncedAt, locale)} · Source:{" "}
              {cmsState.monitorFigures.sourceName}
            </p>
          </div>
          <button
            type="button"
            disabled={!canSyncMonitor}
            onClick={syncMonitorFromEwm}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Sync Q2 2026 EWM Feed</span>
          </button>
        </div>

        <form onSubmit={handleSaveMonitor} className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
              Period
            </label>
            <input
              type="text"
              disabled={!canSyncMonitor}
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
              Headline String
            </label>
            <input
              type="text"
              disabled={!canSyncMonitor}
              value={civStr}
              onChange={(e) => setCivStr(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
              Incidents
            </label>
            <input
              type="number"
              disabled={!canSyncMonitor}
              value={incidentsCount}
              onChange={(e) => setIncidentsCount(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm tabular-nums disabled:bg-[#F3F4F6]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
              Fatalities
            </label>
            <input
              type="number"
              disabled={!canSyncMonitor}
              value={fatalitiesCount}
              onChange={(e) => setFatalitiesCount(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm tabular-nums disabled:bg-[#F3F4F6]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
              Countries w/ Harm
            </label>
            <input
              type="number"
              disabled={!canSyncMonitor}
              value={harmCountriesCount}
              onChange={(e) => setHarmCountriesCount(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm tabular-nums disabled:bg-[#F3F4F6]"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-[11px] font-bold uppercase text-[#4B5358]">
                Infra Incidents
              </label>
              <input
                type="number"
                disabled={!canSyncMonitor}
                value={infraCount}
                onChange={(e) => setInfraCount(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm tabular-nums disabled:bg-[#F3F4F6]"
              />
            </div>
            <button
              type="submit"
              disabled={!canSyncMonitor}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1C2124] px-3.5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45"
            >
              Save
            </button>
          </div>
        </form>
      </section>

      {/* Searchable 193-State Endorsement Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* State List */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs space-y-3">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[#4B5358]" aria-hidden="true" />
            <input
              type="search"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder={`Search ${totalStatesCount} states...`}
              aria-label="Search UN states"
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] py-2 ps-9 pe-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: `All (${totalStatesCount})` },
                { id: "endorsed", label: `Endorsed (${endorsedCountriesCount})` },
                { id: "not_endorsed", label: "Not Endorsed" },
                { id: "harm", label: "Harm Recorded" },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`rounded-xl px-2.5 py-1 text-xs font-bold ${
                  statusFilter === chip.id
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "bg-[#FAF8F4] text-[#4B5358] border border-[#1C2124]/12 hover:bg-[#FFF6DC]"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="max-h-[460px] space-y-1.5 overflow-y-auto pe-1">
            {filteredCountries.map((c) => {
              const active = selectedCountry?.isoNumeric === c.isoNumeric;
              return (
                <button
                  key={c.isoNumeric}
                  type="button"
                  onClick={() => setSelectedIso(c.isoNumeric)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                    active
                      ? "border-[#1C2124] bg-[#FFF6DC]"
                      : "border-[#1C2124]/10 bg-[#FAF8F4] hover:border-[#1C2124]/30"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#1C2124] truncate">{c.name}</div>
                    <div className="text-[11px] text-[#4B5358]">
                      {c.region ?? "UN State"} · Pop {c.populationM}M
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {c.endorsed ? (
                      <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold text-[#0369A1]">
                        Endorsed
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-bold text-[#4B5358]">
                        Pending
                      </span>
                    )}
                    {c.harmRecorded && (
                      <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#B91C1C]">
                        Harm
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* State Detail Editor */}
        <section className="lg:col-span-7 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs">
          {selectedCountry && (
            <form onSubmit={handleSaveCountry} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                    ISO {selectedCountry.isoNumeric} · {selectedCountry.region ?? "UN Member State"}
                  </div>
                  <h2 className="font-editorial text-2xl font-bold text-[#1C2124]">
                    {selectedCountry.name}
                  </h2>
                </div>
                <span className="rounded-full bg-[#FAF8F4] border border-[#1C2124]/12 px-3 py-1 text-xs font-bold tabular-nums">
                  Population: {selectedCountry.populationM}M
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2.5 rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    disabled={!canEditCountries}
                    checked={endorsed}
                    onChange={(e) => setEndorsed(e.target.checked)}
                    className="h-4 w-4 accent-[#0369A1]"
                  />
                  <span>Endorsed Political Declaration</span>
                </label>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Endorsement Month (YYYY-MM)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    disabled={!canEditCountries || !endorsed}
                    value={endorsedDate}
                    onChange={(e) => setEndorsedDate(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm font-mono disabled:bg-[#F3F4F6]"
                  />
                </div>

                <label className="flex items-center gap-2.5 rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    disabled={!canEditCountries}
                    checked={implSteps}
                    onChange={(e) => setImplSteps(e.target.checked)}
                    className="h-4 w-4 accent-[#15803D]"
                  />
                  <span>Implementation Steps Taken</span>
                </label>

                <label className="flex items-center gap-2.5 rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    disabled={!canEditCountries}
                    checked={harmRec}
                    onChange={(e) => setHarmRec(e.target.checked)}
                    className="h-4 w-4 accent-[#B91C1C]"
                  />
                  <span>Civilian Harm Recorded (Monitor)</span>
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Implementation &amp; State Position Note
                </label>
                <textarea
                  rows={2}
                  disabled={!canEditCountries}
                  value={implNote}
                  onChange={(e) => setImplNote(e.target.value)}
                  className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Harm Summary (if applicable)
                </label>
                <textarea
                  rows={2}
                  disabled={!canEditCountries}
                  value={harmSummary}
                  onChange={(e) => setHarmSummary(e.target.value)}
                  className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Parliamentary Ask (feeds Take Action page)
                </label>
                <input
                  type="text"
                  disabled={!canEditCountries}
                  value={parlAsk}
                  onChange={(e) => setParlAsk(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={!canEditCountries}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Save State Record Live</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Zero-Code Bulk CSV / Excel / JSON Globe Data Importer */}
      <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Zero-Code Spreadsheet Sync</span>
            </div>
            <h2 className="mt-1 font-editorial text-xl font-bold text-[#1C2124]">
              Attach CSV / Excel / JSON Updates to the 3D Globe
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadCountriesCsv(cmsState.countries)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1C2124]/20 bg-[#FAF8F4] px-4 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download CSV Template</span>
            </button>
            <label className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1C2124] px-4 py-1.5 text-xs font-bold text-[#FFD357] cursor-pointer hover:bg-[#2C3236]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload .CSV / .JSON</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt,.json"
                disabled={!canEditCountries}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const txt = await f.text();
                  setBulkRaw(txt);
                  setBulkRows(parseCountriesCsvOrJson(txt));
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <textarea
          rows={4}
          dir="ltr"
          disabled={!canEditCountries}
          value={bulkRaw}
          onChange={(e) => {
            setBulkRaw(e.target.value);
            setBulkRows(parseCountriesCsvOrJson(e.target.value));
          }}
          placeholder={"Country,Endorsed,Endorsed_Date,Implementation_Steps,Harm_Recorded,Implementation_Note\nEgypt,Yes,2026-12,Yes,No,National focal point designated"}
          className="w-full rounded-2xl border border-[#1C2124]/20 bg-[#FAF8F4] p-3 font-mono text-xs text-[#1C2124] disabled:opacity-50"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#4B5358]">
            {bulkRows.length > 0
              ? `${bulkRows.length} state row(s) parsed and ready to apply live to the 3D Globe.`
              : "Paste Excel/Google Sheets rows or upload a CSV file above."}
          </span>
          <button
            type="button"
            disabled={!canEditCountries || bulkRows.length === 0}
            onClick={() => {
              const res = bulkImportCountries(bulkRows);
              if (res.matched > 0) {
                setBulkRaw("");
                setBulkRows([]);
              }
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0369A1] px-5 py-2 text-xs font-bold text-white hover:bg-[#075985] disabled:opacity-45"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Apply Bulk Update to Globe</span>
          </button>
        </div>
      </section>
    </div>
  );
}
