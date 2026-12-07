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
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Download,
  FileCode2,
  Globe,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  Table as TableIcon,
} from "lucide-react";
import { TIMELINE_STEPS } from "../../data/countries";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import type { CountryRecord } from "../../types/cms";
import { downloadCountriesCsv, downloadSvgElement } from "../../utils/export";
import { DonutKpiCard } from "../ui";

interface WorldMapSectionProps {
  standalone?: boolean;
  selectedCountryName?: string;
  onSelectCountry?: (country: CountryRecord) => void;
}

interface AtlasFeature {
  type: "Feature";
  id?: string | number;
  properties: { name?: string };
  geometry: GeoJSON.Geometry;
}

type LayerKey = "endorsed" | "notEndorsed" | "implementation" | "harm" | "members";
type ViewMode = "globe" | "map2d" | "table";

const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  endorsed: true,
  notEndorsed: true,
  implementation: false,
  harm: true,
  members: true,
};

const DEFAULT_ROTATION: [number, number, number] = [-15, -22, 0];

export function WorldMapSection({
  standalone = false,
  selectedCountryName: controlledCountryName,
  onSelectCountry,
}: WorldMapSectionProps) {
  const { cmsState } = useCms();
  const { pack, isRtl } = useI18n();
  const { query, navigate } = useRouter();
  const { pushToast } = useToast();

  const countries = cmsState.countries;

  const [layers, setLayers] = useState<Record<LayerKey, boolean>>(() => {
    const l = query.get("layers");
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
    return DEFAULT_LAYERS;
  });

  const [stepIdx, setStepIdx] = useState<number>(() => {
    const s = Number(query.get("step"));
    if (!Number.isNaN(s) && s >= 0 && s < TIMELINE_STEPS.length && query.get("step") !== null) {
      return s;
    }
    return TIMELINE_STEPS.length - 1;
  });

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const v = query.get("view");
    if (v === "globe" || v === "map2d" || v === "table") return v;
    return "globe";
  });

  const [internalCountry, setInternalCountry] = useState<string>(
    () => query.get("country") || "Ireland"
  );
  const [tableFilter, setTableFilter] = useState("");
  const [rotation, setRotation] = useState<[number, number, number]>(DEFAULT_ROTATION);
  const [autoSpin, setAutoSpin] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  });
  const [playing, setPlaying] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{ name: string; status: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startRot: [number, number, number];
  } | null>(null);
  const globeSvgRef = useRef<SVGSVGElement | null>(null);
  const map2dSvgRef = useRef<SVGSVGElement | null>(null);

  // Sync URL query updates (e.g., from Global Search or Country Lookup)
  useEffect(() => {
    const qCountry = query.get("country");
    if (qCountry) setInternalCountry(qCountry);
    const qView = query.get("view");
    if (qView === "globe" || qView === "map2d" || qView === "table") {
      setViewMode(qView);
    }
  }, [query]);

  const activeCountryName = controlledCountryName ?? internalCountry;

  const selectedRecord = useMemo(() => {
    const q = activeCountryName.trim().toLowerCase();
    return (
      countries.find(
        (c) =>
          c.name.toLowerCase() === q ||
          c.atlasNames?.some((a) => a.toLowerCase() === q)
      ) ?? countries[0]
    );
  }, [countries, activeCountryName]);

  const currentStep = TIMELINE_STEPS[stepIdx] ?? TIMELINE_STEPS[TIMELINE_STEPS.length - 1];

  // Auto-spin 3D globe gently while respecting reduced motion
  useEffect(() => {
    if (viewMode !== "globe" || !autoSpin) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const id = window.setInterval(() => {
      if (!dragRef.current?.active) {
        setRotation(([lon, lat, roll]) => [(lon + 0.35) % 360, lat, roll]);
      }
    }, 55);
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

  // Real dataset & populationM-weighted calculations (zero synthetic multipliers)
  const { totalStatesEndorsed, statesPct, popPct } = useMemo(() => {
    const endorsedAtStep = countries.filter((c) => isEndorsedAtStep(c));
    const totalCount = countries.length || 193;
    const totalPop = countries.reduce((acc, c) => acc + (c.populationM || 0), 0);
    const endorsedPop = endorsedAtStep.reduce((acc, c) => acc + (c.populationM || 0), 0);
    return {
      totalStatesEndorsed: endorsedAtStep.length,
      statesPct: Math.round((endorsedAtStep.length / totalCount) * 100),
      popPct: totalPop > 0 ? Math.round((endorsedPop / totalPop) * 100) : 0,
    };
  }, [countries, currentStep.isoCutoff]);

  const selectRecord = (rec: CountryRecord, feat?: AtlasFeature) => {
    setInternalCountry(rec.name);
    onSelectCountry?.(rec);
    if (feat && viewMode === "globe") {
      try {
        const [lon, lat] = geoCentroid(feat as unknown as GeoPermissibleObjects);
        if (!Number.isNaN(lon) && !Number.isNaN(lat)) {
          setAutoSpin(false);
          setRotation([-lon, -lat, 0]);
        }
      } catch {
        // Ignore invalid centroids
      }
    }
  };

  const toggleLayer = (k: LayerKey) =>
    setLayers((prev) => ({ ...prev, [k]: !prev[k] }));

  const handleReset = () => {
    setLayers(DEFAULT_LAYERS);
    setStepIdx(TIMELINE_STEPS.length - 1);
    setPlaying(false);
    setViewMode("globe");
    setRotation(DEFAULT_ROTATION);
    setTableFilter("");
    setInternalCountry("Ireland");
    pushToast({ variant: "info", title: pack.map.reset });
  };

  const handleShare = async () => {
    const activeKeys = Object.entries(layers)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(",");
    const params = new URLSearchParams({
      layers: activeKeys,
      step: String(stepIdx),
      view: viewMode,
      country: selectedRecord.name,
    });
    const shareUrl = `${window.location.origin}/map?${params.toString()}`;
    if (standalone) {
      window.history.replaceState(null, "", `/map?${params.toString()}`);
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    setCopied(true);
    pushToast({
      variant: "success",
      title: pack.map.copied,
      description: shareUrl,
    });
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadSvg = () => {
    const targetSvg =
      viewMode === "globe" ? globeSvgRef.current : map2dSvgRef.current;
    if (!targetSvg) {
      setViewMode("map2d");
      pushToast({
        variant: "info",
        title: pack.map.viewMap2D,
        description: "Switched to 2D Map view — click SVG again to export vector map.",
      });
      return;
    }
    downloadSvgElement(
      targetSvg,
      `inew-world-map-${viewMode}-${currentStep.isoCutoff}.svg`
    );
    pushToast({ variant: "success", title: `${pack.map.downloadSvg} ready` });
  };

  const layerItems: { key: LayerKey; label: string; dotClass: string }[] = [
    { key: "endorsed", label: pack.map.layerEndorsed, dotClass: "bg-[#0369A1]" },
    {
      key: "notEndorsed",
      label: pack.map.layerNotEndorsed,
      dotClass: "bg-[#CBD5E1] border border-[#64748B]",
    },
    {
      key: "implementation",
      label: pack.map.layerImplementation,
      dotClass: "bg-[#15803D]",
    },
    { key: "harm", label: pack.map.layerHarm, dotClass: "bg-[#DC2626]" },
    {
      key: "members",
      label: pack.map.layerMembers,
      dotClass: "bg-[#FFD357] border-2 border-[#B45309]",
    },
  ];

  const renderCountryStyles = (rec: CountryRecord | undefined) => {
    const endorsed = isEndorsedAtStep(rec);
    const hasImpl = Boolean(rec?.implementationSteps);
    const hasHarm = Boolean(rec?.harmRecorded);
    const hasMember = Boolean(rec && rec.membersActive.length > 0);
    const isSelected = Boolean(
      rec && rec.name.toLowerCase() === selectedRecord.name.toLowerCase()
    );

    const dualEndorsedAndHarm = layers.endorsed && endorsed && layers.harm && hasHarm;

    let fill = viewMode === "globe" ? "#DCE2E8" : "#E5E2DA";
    if (rec) {
      if (dualEndorsedAndHarm) {
        fill = "url(#endorsedHarmPattern)";
      } else if (layers.harm && hasHarm) {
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

    // High-contrast >=3:1 member borders (dark amber on light cream 2D map, bright gold on dark 3D globe)
    const stroke = isSelected
      ? viewMode === "globe"
        ? "#FFFFFF"
        : "#1C2124"
      : layers.members && hasMember
      ? viewMode === "globe"
        ? "#FACC15"
        : "#B45309"
      : viewMode === "globe"
      ? "#0F172A"
      : "#FAF8F4";
    const strokeWidth = isSelected
      ? 2.2
      : layers.members && hasMember
      ? 1.8
      : 0.55;

    return {
      fill,
      stroke,
      strokeWidth,
      endorsed,
      hasHarm,
      hasMember,
      dualEndorsedAndHarm,
    };
  };

  const filteredTableCountries = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.region?.toLowerCase().includes(q) ?? false) ||
        c.membersActive.some((m) => m.toLowerCase().includes(q))
    );
  }, [countries, tableFilter]);

  const rotateGlobeBy = (dlon: number, dlat: number) => {
    setAutoSpin(false);
    setRotation(([lon, lat, roll]) => [
      (lon + dlon + 360) % 360,
      Math.max(-65, Math.min(65, lat + dlat)),
      roll,
    ]);
  };

  return (
    <section
      id="map"
      aria-labelledby="map-heading"
      className="py-14 sm:py-16 border-t border-[#1C2124]/10 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.14em] rtl:tracking-normal text-[#0369A1] mb-2">
              {pack.map.kicker}
            </p>
            <h2
              id="map-heading"
              className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C2124] tracking-tight"
            >
              {pack.map.heading}
            </h2>
            <p className="mt-2 text-[#4B5358] text-sm sm:text-base leading-relaxed">
              {pack.map.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Mode View Switcher */}
            <div
              className="inline-flex rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] p-1"
              role="group"
              aria-label="Map visualization mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === "globe"}
                onClick={() => setViewMode("globe")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === "globe"
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.map.viewGlobe}</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "map2d"}
                onClick={() => setViewMode("map2d")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === "map2d"
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.map.viewMap2D}</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === "table"
                    ? "bg-[#1C2124] text-[#FFD357]"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.map.viewTable}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{copied ? pack.map.copied : pack.map.shareMap}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadCountriesCsv(countries)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2C3236] transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{pack.map.downloadCsv}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>{pack.map.downloadSvg}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-xs font-semibold text-[#4B5358] hover:bg-[#FAF8F4] hover:text-[#1C2124] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pack.map.reset}</span>
            </button>
          </div>
        </div>

        {/* 5 Toggleable Map Layers */}
        <div
          className="flex flex-wrap items-center gap-2 mb-6"
          role="group"
          aria-label={pack.map.layersLabel}
        >
          {layerItems.map((item) => {
            const on = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleLayer(item.key)}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  on
                    ? "bg-[#1C2124] text-white border-[#1C2124]"
                    : "bg-[#FAF8F4] text-[#2C3236] border-[#1C2124]/15 hover:border-[#1C2124]/40"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
          {layers.endorsed && layers.harm && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#4B5358] px-2">
              <span
                className="inline-block h-3 w-4 rounded-xs border border-[#1C2124]/20"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(135deg, #0369A1 0 4px, #DC2626 4px 8px)",
                }}
                aria-hidden="true"
              />
              <span>{pack.map.dualBadgeNote}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Map / Globe / Accessible Table Canvas */}
          <div className="lg:col-span-9 rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] overflow-hidden">
            {viewMode === "table" ? (
              <div className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="map-table-filter" className="sr-only">
                    {pack.map.tableFilterPlaceholder}
                  </label>
                  <input
                    id="map-table-filter"
                    type="search"
                    value={tableFilter}
                    onChange={(e) => setTableFilter(e.target.value)}
                    placeholder={pack.map.tableFilterPlaceholder}
                    className="w-full sm:max-w-xs min-h-[40px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-sm text-[#1C2124] placeholder:text-[#4B5358]"
                  />
                  <span className="text-xs font-semibold text-[#4B5358] tabular-nums">
                    {pack.map.showingCount}: {filteredTableCountries.length} / {countries.length}
                  </span>
                </div>

                <div className="max-h-[480px] overflow-auto rounded-xl border border-[#1C2124]/10 bg-white">
                  <table className="w-full text-start border-collapse text-sm shat-table-stacked">
                    <caption className="sr-only">{pack.map.tableCaption}</caption>
                    <thead className="sticky top-0 bg-[#1C2124] text-white text-xs uppercase tracking-wider rtl:tracking-normal">
                      <tr>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColCountry}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColStatus}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColDate}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColImpl}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColHarm}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColPop}
                        </th>
                        <th scope="col" className="p-3 text-start">
                          {pack.map.tableColMembers}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C2124]/10">
                      {filteredTableCountries.map((c) => {
                        const end = isEndorsedAtStep(c);
                        const isSelected = c.isoNumeric === selectedRecord.isoNumeric;
                        return (
                          <tr
                            key={c.isoNumeric}
                            className={
                              isSelected ? "bg-[#FFF6DC]" : "hover:bg-[#FAF8F4]"
                            }
                          >
                            <td data-label={pack.map.tableColCountry} className="p-3">
                              <button
                                type="button"
                                onClick={() => selectRecord(c)}
                                className="font-bold text-[#0369A1] hover:underline text-start"
                              >
                                {c.name}
                              </button>
                            </td>
                            <td data-label={pack.map.tableColStatus} className="p-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  end
                                    ? "bg-[#E0F2FE] text-[#075985]"
                                    : "bg-[#F3EFE6] text-[#4B5358]"
                                }`}
                              >
                                {end
                                  ? pack.hero.endorsedBadge
                                  : pack.hero.notEndorsedBadge}
                              </span>
                            </td>
                            <td
                              data-label={pack.map.tableColDate}
                              className="p-3 text-xs tabular-nums text-[#2C3236]"
                            >
                              {end ? c.endorsedDate || "2022-11" : "—"}
                            </td>
                            <td
                              data-label={pack.map.tableColImpl}
                              className="p-3 text-xs text-[#2C3236]"
                            >
                              {c.implementationSteps
                                ? pack.hero.implYes
                                : pack.hero.implPending}
                            </td>
                            <td data-label={pack.map.tableColHarm} className="p-3 text-xs">
                              {c.harmRecorded ? (
                                <span className="font-semibold text-[#B91C1C]">
                                  {pack.hero.harmRecorded}
                                </span>
                              ) : (
                                <span className="text-[#4B5358]">
                                  {pack.hero.harmNone}
                                </span>
                              )}
                            </td>
                            <td
                              data-label={pack.map.tableColPop}
                              className="p-3 text-xs tabular-nums text-[#2C3236]"
                            >
                              {c.populationM.toFixed(1)}M
                            </td>
                            <td
                              data-label={pack.map.tableColMembers}
                              className="p-3 text-xs tabular-nums text-[#2C3236]"
                            >
                              {c.membersActive.length}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="p-3 sm:p-5">
                {/* Status + Keyboard Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5358] mb-3">
                  <span aria-live="polite" className="font-semibold text-[#1C2124]">
                    {hoveredInfo
                      ? `${hoveredInfo.name} — ${hoveredInfo.status}`
                      : pack.map.inspectorPrompt}
                  </span>

                  {viewMode === "globe" && (
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(-20, 0)}
                        aria-label={pack.map.rotateLeft}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/20 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(20, 0)}
                        aria-label={pack.map.rotateRight}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/20 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(0, 15)}
                        aria-label={pack.map.rotateUp}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/20 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(0, -15)}
                        aria-label={pack.map.rotateDown}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/20 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoSpin(false);
                          setRotation(DEFAULT_ROTATION);
                        }}
                        aria-label={pack.map.resetGlobe}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#1C2124]/20 bg-white px-2.5 text-[11px] font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>{pack.map.resetGlobe}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAutoSpin((s) => !s)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1C2124] px-2.5 text-[11px] font-bold text-[#FFD357]"
                      >
                        <RotateCw
                          className={`h-3 w-3 ${autoSpin ? "animate-spin" : ""}`}
                          aria-hidden="true"
                        />
                        <span>
                          {autoSpin ? pack.map.autoSpinOn : pack.map.autoSpinOff}
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {viewMode === "globe" ? (
                  <div
                    className="rounded-xl bg-gradient-to-b from-[#0F172A] via-[#17222D] to-[#1C2124] p-2 sm:p-3 cursor-grab active:cursor-grabbing touch-none select-none"
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest("path[role='button']")) {
                        // Allow drag to still initiate cleanly
                      }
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
                      ref={globeSvgRef}
                      viewBox="0 0 940 480"
                      role="img"
                      aria-label={pack.map.heading}
                      className="w-full h-auto block globe-halo"
                    >
                      <defs>
                        <radialGradient id="oceanSphereGrad" cx="38%" cy="32%" r="68%">
                          <stop offset="0%" stopColor="#1E3A5F" />
                          <stop offset="65%" stopColor="#0F233A" />
                          <stop offset="100%" stopColor="#081421" />
                        </radialGradient>
                        <pattern
                          id="endorsedHarmPattern"
                          width="8"
                          height="8"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(45)"
                        >
                          <rect width="4" height="8" fill="#0369A1" />
                          <rect x="4" width="4" height="8" fill="#DC2626" />
                        </pattern>
                      </defs>

                      <path
                        d={path3D({ type: "Sphere" } as GeoPermissibleObjects) || ""}
                        fill="url(#oceanSphereGrad)"
                        stroke="#38BDF8"
                        strokeOpacity="0.4"
                        strokeWidth="1.4"
                      />

                      <path
                        d={path3D(graticule as unknown as GeoPermissibleObjects) || ""}
                        fill="none"
                        stroke="#94A3B8"
                        strokeOpacity="0.16"
                        strokeWidth="0.6"
                      />

                      <g>
                        {geoFeatures.map((feat, idx) => {
                          const iso = String(feat.id ?? "").padStart(3, "0");
                          const rec = countryByIso.get(iso);
                          const d = path3D(feat as unknown as GeoPermissibleObjects);
                          if (!d) return null;
                          const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } =
                            renderCountryStyles(rec);
                          const labelName = rec?.name || feat.properties?.name || "State";
                          const statusDesc = rec
                            ? `${endorsed ? pack.hero.endorsedBadge : pack.hero.notEndorsedBadge}${
                                hasHarm ? ` · ${pack.hero.harmRecorded}` : ""
                              }${
                                hasMember
                                  ? ` · ${rec.membersActive.length} INEW`
                                  : ""
                              }`
                            : "UN state";

                          return (
                            <path
                              key={`${iso}-${idx}`}
                              d={d}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={strokeWidth}
                              tabIndex={rec ? 0 : undefined}
                              role={rec ? "button" : undefined}
                              aria-label={rec ? `${labelName}: ${statusDesc}` : undefined}
                              className={
                                rec
                                  ? "cursor-pointer hover:opacity-85 focus:outline-none focus:stroke-[#FFD357] focus:stroke-[2.5]"
                                  : ""
                              }
                              onMouseEnter={() =>
                                setHoveredInfo({ name: labelName, status: statusDesc })
                              }
                              onMouseLeave={() => setHoveredInfo(null)}
                              onClick={() => {
                                if (rec) selectRecord(rec, feat);
                              }}
                              onKeyDown={(e) => {
                                if (rec && (e.key === "Enter" || e.key === " ")) {
                                  e.preventDefault();
                                  selectRecord(rec, feat);
                                }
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
                    ref={map2dSvgRef}
                    viewBox="0 0 940 480"
                    role="img"
                    aria-label={pack.map.heading}
                    className="w-full h-auto block select-none rounded-xl"
                  >
                    <defs>
                      <pattern
                        id="endorsedHarmPattern"
                        width="8"
                        height="8"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(45)"
                      >
                        <rect width="4" height="8" fill="#0369A1" />
                        <rect x="4" width="4" height="8" fill="#DC2626" />
                      </pattern>
                    </defs>
                    <rect x="0" y="0" width="940" height="480" rx="12" fill="#F2EFE8" />
                    <g>
                      {geoFeatures.map((feat, idx) => {
                        const iso = String(feat.id ?? "").padStart(3, "0");
                        const rec = countryByIso.get(iso);
                        const d = path2D(feat as unknown as GeoPermissibleObjects) || "";
                        const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } =
                          renderCountryStyles(rec);
                        const labelName = rec?.name || feat.properties?.name || "State";
                        const statusDesc = rec
                          ? `${endorsed ? pack.hero.endorsedBadge : pack.hero.notEndorsedBadge}${
                              hasHarm ? ` · ${pack.hero.harmRecorded}` : ""
                            }${
                              hasMember
                                ? ` · ${rec.membersActive.length} INEW`
                                : ""
                            }`
                          : "UN state";

                        return (
                          <path
                            key={`${iso}-${idx}`}
                            d={d}
                            fill={fill}
                            stroke={stroke}
                            strokeWidth={strokeWidth}
                            tabIndex={rec ? 0 : undefined}
                            role={rec ? "button" : undefined}
                            aria-label={rec ? `${labelName}: ${statusDesc}` : undefined}
                            className={
                              rec
                                ? "cursor-pointer hover:opacity-85 focus:outline-none focus:stroke-[#1C2124] focus:stroke-[2.5]"
                                : ""
                            }
                            onMouseEnter={() =>
                              setHoveredInfo({ name: labelName, status: statusDesc })
                            }
                            onMouseLeave={() => setHoveredInfo(null)}
                            onClick={() => {
                              if (rec) selectRecord(rec);
                            }}
                            onKeyDown={(e) => {
                              if (rec && (e.key === "Enter" || e.key === " ")) {
                                e.preventDefault();
                                selectRecord(rec);
                              }
                            }}
                          >
                            <title>{`${labelName}: ${statusDesc}`}</title>
                          </path>
                        );
                      })}
                    </g>
                  </svg>
                )}

                {/* Timeline Scrubber (Dublin Nov 2022 -> Present) */}
                <div className="mt-4 rounded-xl border border-[#1C2124]/12 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!playing && stepIdx >= TIMELINE_STEPS.length - 1) setStepIdx(0);
                      setPlaying((p) => !p);
                    }}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#FFD357] px-3.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors shrink-0"
                  >
                    {playing ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{playing ? pack.map.pause : pack.map.play}</span>
                  </button>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <label htmlFor="endorsement-scrubber" className="sr-only">
                      {pack.map.timelineLabel}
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
                    <span className="text-xs font-bold text-[#1C2124] whitespace-nowrap sm:text-end tabular-nums">
                      {currentStep.label}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right/End KPI Donuts + State Inspector */}
          <div className="lg:col-span-3 space-y-4">
            <DonutKpiCard
              label={pack.map.donutStatesLabel}
              percent={statesPct}
              sublabel={`${totalStatesEndorsed} / ${countries.length} · ${pack.map.donutStatesSub}`}
              colorHex="#0369A1"
            />
            <DonutKpiCard
              label={pack.map.donutPopLabel}
              percent={popPct}
              sublabel={pack.map.donutPopSub}
              colorHex="#D97706"
            />

            {/* Selected State Profile Card */}
            <div className="rounded-2xl border border-[#1C2124]/15 bg-[#1C2124] p-5 text-white">
              <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
                {pack.map.inspectorTitle}
              </div>
              <h3 className="mt-1 font-editorial text-2xl font-bold text-white">
                {selectedRecord.name}
              </h3>

              {/* Dual Status Badges */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isEndorsedAtStep(selectedRecord)
                      ? "bg-[#0369A1] text-white"
                      : "bg-white/10 text-[#FAF8F4]"
                  }`}
                >
                  {isEndorsedAtStep(selectedRecord)
                    ? `${pack.hero.endorsedBadge} (${selectedRecord.endorsedDate || "2022-11"})`
                    : pack.hero.notEndorsedBadge}
                </span>

                {selectedRecord.harmRecorded && (
                  <span className="inline-flex items-center rounded-full bg-[#B91C1C] px-2.5 py-1 text-xs font-semibold text-white">
                    {pack.hero.harmRecorded}
                  </span>
                )}
              </div>

              <div className="mt-3 text-xs text-[#D1D5DB] tabular-nums">
                <strong className="text-white">{pack.map.inspectorPopulation}:</strong>{" "}
                {selectedRecord.populationM.toFixed(1)}M
                {selectedRecord.region ? ` · ${selectedRecord.region}` : ""}
              </div>

              <div className="mt-2.5 text-xs text-[#D1D5DB] leading-relaxed">
                <strong className="text-white">
                  {pack.map.inspectorImplementation}:
                </strong>{" "}
                {selectedRecord.implementationNote}
              </div>

              {selectedRecord.harmRecorded && (
                <div className="mt-2.5 rounded-xl border border-red-400/25 bg-red-950/35 p-2.5 text-xs text-red-100 leading-relaxed">
                  <strong>{pack.map.inspectorHarm}:</strong> {selectedRecord.harmSummary}
                </div>
              )}

              <div className="mt-3 text-xs text-[#D1D5DB]">
                <strong className="text-white">{pack.hero.membersActiveLabel}:</strong>{" "}
                {selectedRecord.membersActive.length > 0
                  ? selectedRecord.membersActive.join(", ")
                  : pack.hero.noMembersListed}
              </div>

              {selectedRecord.unodaGoodPracticeUrl && (
                <a
                  href={selectedRecord.unodaGoodPracticeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#FFD357] hover:underline"
                >
                  <span>{pack.map.inspectorUnodaLink}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/take-action/parliamentarian?country=${encodeURIComponent(
                      selectedRecord.name
                    )}`
                  )
                }
                className="mt-4 flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#FFD357] px-3 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
              >
                <span>
                  {pack.hero.takeActionCountry}: {selectedRecord.name}
                </span>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 ${isRtl ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
