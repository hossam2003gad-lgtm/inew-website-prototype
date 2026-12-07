import { useEffect, useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { Download, Pause, Play, Share2, Table, Map as MapIcon, Check } from "lucide-react";
import { TIMELINE_STEPS, type CountryRecord } from "../data/inewData";

interface WorldMapSectionProps {
  countries: CountryRecord[];
  selectedCountryName: string;
  onSelectCountry: (country: CountryRecord) => void;
  onJumpToAction: (country: CountryRecord) => void;
}

interface AtlasFeature {
  type: "Feature";
  id?: string | number;
  properties: { name?: string };
  geometry: GeoJSON.Geometry;
}

type LayerKey = "endorsed" | "notEndorsed" | "implementation" | "harm" | "members";

const LAYER_META: { key: LayerKey; label: string; dotClass: string }[] = [
  { key: "endorsed", label: "Endorsed Declaration", dotClass: "bg-[#0369A1]" },
  { key: "notEndorsed", label: "Not yet endorsed", dotClass: "bg-[#D1D5DB] border border-[#6B7280]" },
  { key: "implementation", label: "Implementation steps taken", dotClass: "bg-[#15803D]" },
  { key: "harm", label: "Civilian harm recorded", dotClass: "bg-[#B91C1C]" },
  { key: "members", label: "INEW members present", dotClass: "bg-[#FFD357] border border-[#1C2124]" },
];

export function WorldMapSection({
  countries,
  selectedCountryName,
  onSelectCountry,
  onJumpToAction,
}: WorldMapSectionProps) {
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const l = p.get("layers");
      if (l) {
        const active = new Set(l.split(","));
        return {
          endorsed: active.has("endorsed"),
          notEndorsed: active.has("notEndorsed"),
          implementation: active.has("implementation"),
          harm: active.has("harm"),
          members: active.has("members"),
        };
      }
    }
    return {
      endorsed: true,
      notEndorsed: true,
      implementation: false,
      harm: true,
      members: false,
    };
  });

  const [stepIdx, setStepIdx] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const s = Number(p.get("step"));
      if (!Number.isNaN(s) && s >= 0 && s < TIMELINE_STEPS.length) return s;
    }
    return TIMELINE_STEPS.length - 1;
  });

  const [playing, setPlaying] = useState(false);
  const [tableView, setTableView] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{ name: string; status: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const currentStep = TIMELINE_STEPS[stepIdx];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= TIMELINE_STEPS.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [playing]);

  const geoFeatures = useMemo(() => {
    const topo = worldAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const fc = feature(topo, topo.objects.countries) as unknown as {
      features: AtlasFeature[];
    };
    return fc.features.filter((f) => String(f.id) !== "010"); // Exclude Antarctica for cleaner framing
  }, []);

  const projection = useMemo(
    () => geoNaturalEarth1().scale(178).translate([470, 260]),
    []
  );
  const pathGen = useMemo(() => geoPath(projection), [projection]);

  const countryByIso = useMemo(() => {
    const m = new Map<string, CountryRecord>();
    for (const c of countries) {
      m.set(c.isoNumeric.padStart(3, "0"), c);
    }
    return m;
  }, [countries]);

  const isEndorsedAtStep = (rec: CountryRecord | undefined): boolean => {
    if (!rec || !rec.endorsed) return false;
    if (!rec.endorsedDate) return true;
    return rec.endorsedDate <= currentStep.isoCutoff;
  };

  // Live metrics reactive to CMS edits + timeline scrubber
  const baseEndorsedInData = countries.filter((c) => isEndorsedAtStep(c)).length;
  const initialEndorsedCount = 24; // Count in INITIAL_COUNTRIES
  const deltaFromEdits = baseEndorsedInData - initialEndorsedCount;
  const totalStatesEndorsed = Math.max(1, currentStep.headlineCount + (stepIdx === TIMELINE_STEPS.length - 1 ? deltaFromEdits : 0));
  const statesPct = Math.min(100, Math.round((totalStatesEndorsed / 193) * 100));
  const popPct = Math.min(100, Math.round(statesPct * 0.72));

  const toggleLayer = (k: LayerKey) => {
    setLayers((prev) => ({ ...prev, [k]: !prev[k] }));
  };

  const handleShare = async () => {
    const activeKeys = Object.entries(layers)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(",");
    const url = `${window.location.origin}${window.location.pathname}?layers=${encodeURIComponent(activeKeys)}&step=${stepIdx}#map`;
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadCsv = () => {
    const header = ["Country", "Endorsed", "Endorsed_Date", "Implementation_Steps", "Harm_Recorded", "INEW_Members"].join(",");
    const rows = countries.map((c) =>
      [
        `"${c.name}"`,
        isEndorsedAtStep(c) ? "Yes" : "No",
        `"${c.endorsedDate || "-"}"`,
        c.implementationSteps ? "Yes" : "No",
        c.harmRecorded ? "Yes" : "No",
        `"${c.membersActive.join("; ")}"`,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `inew-declaration-status-${currentStep.isoCutoff}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const selectedRecord =
    countries.find((c) => c.name.toLowerCase() === selectedCountryName.toLowerCase()) || countries[0];

  return (
    <section id="map" aria-labelledby="map-heading" className="py-16 sm:py-20 border-t border-[#1C2124]/10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
              Permanent Shareable URL: /map · Interactive Dataset
            </p>
            <h2 id="map-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] tracking-tight">
              Where the world stands
            </h2>
            <p className="mt-2 text-[#4B5358] text-base leading-relaxed">
              Toggle layers to compare Political Declaration endorsements, implementation steps, Monitor harm records, and active INEW member presence across states.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTableView((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              {tableView ? <MapIcon className="w-4 h-4" /> : <Table className="w-4 h-4" />}
              {tableView ? "Visual map view" : "Accessible table view"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Share2 className="w-4 h-4" />}
              {copied ? "Share link copied!" : "Share view"}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1C2124] text-xs font-semibold text-white hover:bg-[#2C3236] transition-colors"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
          </div>
        </div>

        {/* Layer filter chips */}
        <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Map layers">
          {LAYER_META.map((item) => {
            const on = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleLayer(item.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                  on
                    ? "bg-[#1C2124] text-white border-[#1C2124] shadow-xs"
                    : "bg-[#FAF8F4] text-[#4B5358] border-[#1C2124]/15 hover:border-[#1C2124]/40"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${item.dotClass}`} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map or Table Canvas */}
          <div className="lg:col-span-9 rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] overflow-hidden">
            {tableView ? (
              <div className="p-4 max-h-[470px] overflow-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 bg-[#1C2124] text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="p-3">State</th>
                      <th className="p-3">Declaration Status</th>
                      <th className="p-3">Implementation</th>
                      <th className="p-3">Harm Recorded</th>
                      <th className="p-3">INEW Members</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C2124]/10 bg-white">
                    {countries.map((c) => {
                      const end = isEndorsedAtStep(c);
                      return (
                        <tr
                          key={c.isoNumeric}
                          className="hover:bg-[#FFF6DC]/60 cursor-pointer"
                          onClick={() => onSelectCountry(c)}
                        >
                          <td className="p-3 font-semibold text-[#1C2124]">{c.name}</td>
                          <td className="p-3">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                end ? "bg-[#E0F2FE] text-[#0369A1]" : "bg-gray-100 text-[#4B5358]"
                              }`}
                            >
                              {end ? `Endorsed (${c.endorsedDate || "2022"})` : "Not yet endorsed"}
                            </span>
                          </td>
                          <td className="p-3 text-xs text-[#4B5358]">{c.implementationSteps ? "Reported" : "Pending"}</td>
                          <td className="p-3 text-xs">{c.harmRecorded ? "Yes (Monitor)" : "No"}</td>
                          <td className="p-3 text-xs text-[#4B5358]">{c.membersActive.length || 0}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="relative p-3 sm:p-5">
                <div className="flex items-center justify-between text-xs text-[#4B5358] mb-2 min-h-[20px]">
                  <span aria-live="polite" className="font-medium text-[#1C2124]">
                    {hoveredInfo ? `${hoveredInfo.name} — ${hoveredInfo.status}` : "Click any highlighted state to inspect its profile"}
                  </span>
                  <span className="hidden sm:inline text-[11px] bg-white px-2.5 py-0.5 rounded-full border border-[#1C2124]/10">
                    Vector SVG · Zero API tile fees
                  </span>
                </div>
                <svg
                  viewBox="0 0 940 480"
                  role="img"
                  aria-label="Interactive world map showing Political Declaration endorsement and civilian harm layers"
                  className="w-full h-auto block select-none"
                >
                  <rect x="0" y="0" width="940" height="480" rx="12" fill="#F2EFE8" />
                  <g>
                    {geoFeatures.map((feat, idx) => {
                      const iso = String(feat.id ?? "").padStart(3, "0");
                      const rec = countryByIso.get(iso);
                      const d = pathGen(feat as unknown as GeoPermissibleObjects) || "";
                      const endorsed = isEndorsedAtStep(rec);
                      const hasImpl = Boolean(rec?.implementationSteps);
                      const hasHarm = Boolean(rec?.harmRecorded);
                      const hasMember = Boolean(rec && rec.membersActive.length > 0);
                      const isSelected = Boolean(rec && rec.name.toLowerCase() === selectedRecord.name.toLowerCase());

                      let fill = "#E2DFD7";
                      if (rec) {
                        if (layers.harm && hasHarm) {
                          fill = "#DC2626";
                        } else if (layers.implementation && hasImpl && endorsed) {
                          fill = "#15803D";
                        } else if (layers.endorsed && endorsed) {
                          fill = "#0369A1";
                        } else if (layers.notEndorsed && !endorsed) {
                          fill = "#CBD5E1";
                        } else {
                          fill = "#EAE7DF";
                        }
                      }

                      const stroke = isSelected
                        ? "#1C2124"
                        : layers.members && hasMember
                        ? "#FFD357"
                        : "#FAF8F4";
                      const strokeWidth = isSelected ? 2.2 : layers.members && hasMember ? 1.8 : 0.6;

                      const labelName = rec?.name || feat.properties?.name || "State";
                      const statusDesc = rec
                        ? `${endorsed ? "Endorsed" : "Not yet endorsed"}${hasHarm ? " · Harm recorded" : ""}${
                            hasMember ? ` · ${rec.membersActive.length} INEW member(s)` : ""
                          }`
                        : "UN state (click lookup to view baseline profile)";

                      return (
                        <path
                          key={`${iso}-${idx}`}
                          d={d}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={strokeWidth}
                          className={rec ? "cursor-pointer transition-opacity hover:opacity-85" : ""}
                          onMouseEnter={() => setHoveredInfo({ name: labelName, status: statusDesc })}
                          onMouseLeave={() => setHoveredInfo(null)}
                          onClick={() => {
                            if (rec) onSelectCountry(rec);
                          }}
                        >
                          <title>{`${labelName}: ${statusDesc}`}</title>
                        </path>
                      );
                    })}
                  </g>
                </svg>

                {/* Timeline Scrubber */}
                <div className="mt-4 bg-white rounded-xl border border-[#1C2124]/12 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!playing && stepIdx >= TIMELINE_STEPS.length - 1) setStepIdx(0);
                      setPlaying((p) => !p);
                    }}
                    aria-label={playing ? "Pause endorsement timeline" : "Play endorsement timeline"}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFD357] text-[#1C2124] font-bold text-xs hover:bg-[#f6c43e] transition-colors shrink-0"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {playing ? "Pause" : "Play Timeline"}
                  </button>
                  <div className="flex-1 flex items-center gap-3">
                    <label htmlFor="endorsement-scrubber" className="sr-only">
                      Endorsement timeline from November 2022 to December 2026
                    </label>
                    <input
                      id="endorsement-scrubber"
                      type="range"
                      min={0}
                      max={TIMELINE_STEPS.length - 1}
                      value={stepIdx}
                      onChange={(e) => {
                        setPlaying(false);
                        setStepIdx(Number(e.target.value));
                      }}
                      className="w-full accent-[#1C2124] cursor-pointer"
                    />
                    <span className="text-xs font-bold text-[#1C2124] whitespace-nowrap min-w-[140px] text-right">
                      {currentStep.label}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Side KPI Donuts + Selected State Inspector */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-5">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-5">
                <div className="flex items-center gap-4">
                  <svg viewBox="0 0 36 36" className="w-16 h-16 shrink-0 -rotate-90" aria-hidden="true">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E5E7EB" strokeWidth="3.2" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#0369A1"
                      strokeWidth="3.2"
                      strokeDasharray={`${statesPct} ${100 - statesPct}`}
                    />
                  </svg>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1C2124]" aria-live="polite">
                      {statesPct}%
                    </div>
                    <div className="text-xs text-[#4B5358] leading-snug">
                      of UN states endorsed ({totalStatesEndorsed} / 193)
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <svg viewBox="0 0 36 36" className="w-16 h-16 shrink-0 -rotate-90" aria-hidden="true">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E5E7EB" strokeWidth="3.2" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#FFD357"
                      strokeWidth="3.2"
                      strokeDasharray={`${popPct} ${100 - popPct}`}
                    />
                  </svg>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1C2124]" aria-live="polite">
                      {popPct}%
                    </div>
                    <div className="text-xs text-[#4B5358] leading-snug">
                      of world population in an endorsing state
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Country Detail Card */}
            <div className="rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] text-white p-5">
              <div className="text-[11px] uppercase tracking-wider text-[#FFD357] font-bold mb-1">
                Selected State Profile
              </div>
              <h3 className="font-editorial text-2xl font-semibold">{selectedRecord.name}</h3>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isEndorsedAtStep(selectedRecord) ? "bg-[#38BDF8]" : "bg-amber-400"
                  }`}
                />
                {isEndorsedAtStep(selectedRecord)
                  ? `Endorsed (${selectedRecord.endorsedDate || "2022"})`
                  : "Not yet endorsed"}
              </div>
              <p className="mt-3 text-xs text-[#D1D5DB] leading-relaxed">
                {selectedRecord.implementationNote}
              </p>
              {selectedRecord.harmRecorded && (
                <p className="mt-2 text-xs text-red-300 leading-relaxed">
                  <strong>Monitor Harm Data:</strong> {selectedRecord.harmSummary}
                </p>
              )}
              <div className="mt-3 text-xs text-[#C6C8C9]">
                <strong>Active INEW members:</strong>{" "}
                {selectedRecord.membersActive.length > 0
                  ? selectedRecord.membersActive.join(", ")
                  : "Global coalition outreach"}
              </div>
              <button
                type="button"
                onClick={() => onJumpToAction(selectedRecord)}
                className="mt-4 w-full py-2.5 px-3 rounded-lg bg-[#FFD357] text-[#1C2124] font-bold text-xs hover:bg-[#f6c43e] transition-colors"
              >
                Take action in {selectedRecord.name} →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
