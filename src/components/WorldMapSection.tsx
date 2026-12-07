import { useEffect, useMemo, useRef, useState } from "react";
import {
  geoCentroid,
  geoGraticule10,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
} from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { Check, Download, Globe, Map as MapIcon, Pause, Play, RotateCw, Share2, Table } from "lucide-react";
import { TIMELINE_STEPS, type CountryRecord } from "../data/inewData";

interface WorldMapSectionProps {
  countries: CountryRecord[];
  selectedCountryName: string;
  onSelectCountry: (country: CountryRecord) => void;
  onJumpToAction: (country: CountryRecord) => void;
  headingText?: string;
  kickerText?: string;
  descText?: string;
}

interface AtlasFeature {
  type: "Feature";
  id?: string | number;
  properties: { name?: string };
  geometry: GeoJSON.Geometry;
}

type LayerKey = "endorsed" | "notEndorsed" | "implementation" | "harm" | "members";
type ViewMode = "globe" | "map2d" | "table";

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
  headingText = "Where the world stands",
  kickerText = "Permanent Shareable URL: /map · 3D Globe + 2D Vector + WCAG Table",
  descText = "Spin the interactive 3D globe or switch to 2D / Accessible Table to inspect endorsements, implementation steps, harm records, and INEW members.",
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

  const [viewMode, setViewMode] = useState<ViewMode>("globe");
  const [rotation, setRotation] = useState<[number, number, number]>([-15, -22, 0]);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; startRot: [number, number, number] } | null>(null);

  const [playing, setPlaying] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{ name: string; status: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const currentStep = TIMELINE_STEPS[stepIdx];

  // Auto-spin 3D globe gently while respecting reduced motion
  useEffect(() => {
    if (viewMode !== "globe" || !autoSpin) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      if (!dragRef.current?.active) {
        setRotation(([lon, lat, roll]) => [(lon + 0.45) % 360, lat, roll]);
      }
    }, 36);
    return () => window.clearInterval(id);
  }, [viewMode, autoSpin]);

  // Timeline scrubber playback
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
    return fc.features.filter((f) => String(f.id) !== "010");
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  const projection2D = useMemo(() => geoNaturalEarth1().scale(178).translate([470, 260]), []);
  const path2D = useMemo(() => geoPath(projection2D), [projection2D]);

  const projection3D = useMemo(
    () => geoOrthographic().scale(215).translate([470, 240]).clipAngle(90).rotate(rotation),
    [rotation]
  );
  const path3D = useMemo(() => geoPath(projection3D), [projection3D]);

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

  const baseEndorsedInData = countries.filter((c) => isEndorsedAtStep(c)).length;
  const initialEndorsedCount = 24;
  const deltaFromEdits = baseEndorsedInData - initialEndorsedCount;
  const totalStatesEndorsed = Math.max(
    1,
    currentStep.headlineCount + (stepIdx === TIMELINE_STEPS.length - 1 ? deltaFromEdits : 0)
  );
  const statesPct = Math.min(100, Math.round((totalStatesEndorsed / 193) * 100));
  const popPct = Math.min(100, Math.round(statesPct * 0.72));

  const toggleLayer = (k: LayerKey) => setLayers((prev) => ({ ...prev, [k]: !prev[k] }));

  const focusFeatureOnGlobe = (feat: AtlasFeature) => {
    try {
      const [lon, lat] = geoCentroid(feat as unknown as GeoPermissibleObjects);
      if (!Number.isNaN(lon) && !Number.isNaN(lat)) {
        setAutoSpin(false);
        setRotation([-lon, -lat, 0]);
      }
    } catch {
      // Ignore invalid centroids
    }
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
      // Ignore clipboard denials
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

  const renderCountryStyles = (rec: CountryRecord | undefined) => {
    const endorsed = isEndorsedAtStep(rec);
    const hasImpl = Boolean(rec?.implementationSteps);
    const hasHarm = Boolean(rec?.harmRecorded);
    const hasMember = Boolean(rec && rec.membersActive.length > 0);
    const isSelected = Boolean(rec && rec.name.toLowerCase() === selectedRecord.name.toLowerCase());

    let fill = viewMode === "globe" ? "#DCE2E8" : "#E2DFD7";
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
      : viewMode === "globe"
      ? "#0F172A"
      : "#FAF8F4";
    const strokeWidth = isSelected ? 2.1 : layers.members && hasMember ? 1.7 : 0.55;
    return { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember };
  };

  return (
    <section id="map" aria-labelledby="map-heading" className="py-16 sm:py-20 border-t border-[#1C2124]/10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0369A1] mb-2">{kickerText}</p>
            <h2 id="map-heading" className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C2124] tracking-tight">
              {headingText}
            </h2>
            <p className="mt-2 text-[#4B5358] text-base leading-relaxed">{descText}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Mode View Switcher */}
            <div className="inline-flex rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] p-1" role="group" aria-label="Map visualization mode">
              <button
                type="button"
                aria-pressed={viewMode === "globe"}
                onClick={() => setViewMode("globe")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === "globe" ? "bg-[#1C2124] text-[#FFD357]" : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                3D Globe
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "map2d"}
                onClick={() => setViewMode("map2d")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === "map2d" ? "bg-[#1C2124] text-[#FFD357]" : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                2D Map
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  viewMode === "table" ? "bg-[#1C2124] text-[#FFD357]" : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                Table
              </button>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1C2124]/20 bg-[#FAF8F4] text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Share2 className="w-4 h-4" />}
              {copied ? "Copied!" : "Share"}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C2124] text-xs font-semibold text-white hover:bg-[#2C3236]"
            >
              <Download className="w-4 h-4" />
              CSV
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
          {/* Map / 3D Globe / Table Canvas */}
          <div className="lg:col-span-9 rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] overflow-hidden">
            {viewMode === "table" ? (
              <div className="p-4 max-h-[500px] overflow-auto">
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
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5358] mb-2 min-h-[24px]">
                  <span aria-live="polite" className="font-medium text-[#1C2124]">
                    {hoveredInfo
                      ? `${hoveredInfo.name} — ${hoveredInfo.status}`
                      : viewMode === "globe"
                      ? "Drag to spin 3D Globe 360° · Click any state to inspect & center"
                      : "Click any highlighted state to inspect its profile"}
                  </span>
                  {viewMode === "globe" && (
                    <button
                      type="button"
                      onClick={() => setAutoSpin((s) => !s)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C2124] text-[#FFD357] text-[11px] font-bold"
                    >
                      <RotateCw className={`w-3 h-3 ${autoSpin ? "animate-spin" : ""}`} />
                      {autoSpin ? "Auto-Rotate: ON" : "Auto-Rotate: OFF"}
                    </button>
                  )}
                </div>

                {viewMode === "globe" ? (
                  <div
                    className="rounded-xl bg-gradient-to-b from-[#0F172A] via-[#17222D] to-[#1C2124] p-2 sm:p-3 cursor-grab active:cursor-grabbing touch-none select-none"
                    onPointerDown={(e) => {
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      dragRef.current = {
                        active: true,
                        startX: e.clientX,
                        startY: e.clientY,
                        startRot: rotation,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragRef.current?.active) return;
                      const dx = e.clientX - dragRef.current.startX;
                      const dy = e.clientY - dragRef.current.startY;
                      const [lon0, lat0, roll0] = dragRef.current.startRot;
                      const nextLat = Math.max(-65, Math.min(65, lat0 - dy * 0.35));
                      setRotation([lon0 + dx * 0.4, nextLat, roll0]);
                    }}
                    onPointerUp={() => {
                      if (dragRef.current) dragRef.current.active = false;
                    }}
                    onPointerCancel={() => {
                      if (dragRef.current) dragRef.current.active = false;
                    }}
                  >
                    <svg
                      viewBox="0 0 940 480"
                      role="img"
                      aria-label="Interactive 3D orthographic globe showing Political Declaration status"
                      className="w-full h-auto block globe-halo"
                    >
                      <defs>
                        <radialGradient id="oceanSphereGrad" cx="38%" cy="32%" r="68%">
                          <stop offset="0%" stopColor="#1E3A5F" />
                          <stop offset="65%" stopColor="#0F233A" />
                          <stop offset="100%" stopColor="#081421" />
                        </radialGradient>
                      </defs>

                      {/* Globe Sphere */}
                      <path
                        d={path3D({ type: "Sphere" } as GeoPermissibleObjects) || ""}
                        fill="url(#oceanSphereGrad)"
                        stroke="#38BDF8"
                        strokeOpacity="0.4"
                        strokeWidth="1.4"
                      />

                      {/* Latitude / Longitude Graticule */}
                      <path
                        d={path3D(graticule as unknown as GeoPermissibleObjects) || ""}
                        fill="none"
                        stroke="#94A3B8"
                        strokeOpacity="0.16"
                        strokeWidth="0.6"
                      />

                      {/* Countries */}
                      <g>
                        {geoFeatures.map((feat, idx) => {
                          const iso = String(feat.id ?? "").padStart(3, "0");
                          const rec = countryByIso.get(iso);
                          const d = path3D(feat as unknown as GeoPermissibleObjects);
                          if (!d) return null;
                          const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } = renderCountryStyles(rec);
                          const labelName = rec?.name || feat.properties?.name || "State";
                          const statusDesc = rec
                            ? `${endorsed ? "Endorsed" : "Not yet endorsed"}${hasHarm ? " · Harm recorded" : ""}${
                                hasMember ? ` · ${rec.membersActive.length} INEW member(s)` : ""
                              }`
                            : "UN state";
                          return (
                            <path
                              key={`${iso}-${idx}`}
                              d={d}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={strokeWidth}
                              className={rec ? "cursor-pointer hover:opacity-85 transition-opacity" : ""}
                              onMouseEnter={() => setHoveredInfo({ name: labelName, status: statusDesc })}
                              onMouseLeave={() => setHoveredInfo(null)}
                              onClick={() => {
                                focusFeatureOnGlobe(feat);
                                if (rec) onSelectCountry(rec);
                              }}
                            >
                              <title>{`${labelName}: ${statusDesc}`}</title>
                            </path>
                          );
                        })}
                      </g>
                    </svg>
                  </div>
                ) : (
                  <svg
                    viewBox="0 0 940 480"
                    role="img"
                    aria-label="Interactive 2D world map showing Political Declaration endorsement layers"
                    className="w-full h-auto block select-none"
                  >
                    <rect x="0" y="0" width="940" height="480" rx="12" fill="#F2EFE8" />
                    <g>
                      {geoFeatures.map((feat, idx) => {
                        const iso = String(feat.id ?? "").padStart(3, "0");
                        const rec = countryByIso.get(iso);
                        const d = path2D(feat as unknown as GeoPermissibleObjects) || "";
                        const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } = renderCountryStyles(rec);
                        const labelName = rec?.name || feat.properties?.name || "State";
                        const statusDesc = rec
                          ? `${endorsed ? "Endorsed" : "Not yet endorsed"}${hasHarm ? " · Harm recorded" : ""}${
                              hasMember ? ` · ${rec.membersActive.length} INEW member(s)` : ""
                            }`
                          : "UN state";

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
                )}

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
            <div className="rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-5 card-3d">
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

            <div className="rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] text-white p-5 card-3d">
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
              <p className="mt-3 text-xs text-[#D1D5DB] leading-relaxed">{selectedRecord.implementationNote}</p>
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
