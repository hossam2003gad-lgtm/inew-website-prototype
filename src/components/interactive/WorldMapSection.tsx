import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  geoBounds,
  geoCentroid,
  geoGraticule10,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
} from "d3-geo";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileCode2,
  FileSpreadsheet,
  Globe,
  Map as MapIcon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  Sparkles,
  Table as TableIcon,
  Upload,
  X,
} from "lucide-react";
import { TIMELINE_STEPS } from "../../data/countries";
import { useAnalytics } from "../../context/AnalyticsContext";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import type { CountryRecord } from "../../types/cms";
import {
  downloadCountriesCsv,
  downloadSvgElement,
  parseCountriesCsvOrJson,
  type ParsedCountryImportRow,
} from "../../utils/export";
import { DonutKpiCard, Modal } from "../ui";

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

const SHORT_MILESTONE_LABELS: Record<string, string> = {
  "2022-11": "Dublin Nov 22",
  "2023-06": "Mid 2023",
  "2024-04": "Oslo Apr 24",
  "2025-02": "Early 2025",
  "2025-11": "San José Nov 25",
  "2026-12": "Today",
};

export function WorldMapSection({
  standalone = false,
  selectedCountryName: controlledCountryName,
  onSelectCountry,
}: WorldMapSectionProps) {
  const {
    cmsState,
    publishedCaseStudies,
    publishedLatest,
    publishedMembers,
    publishedPublications,
    publishedSocialPosts,
    updateCountry,
    bulkImportCountries,
  } = useCms();
  const { trackEvent } = useAnalytics();
  const { user, switchRole } = useAuth();
  const { pack, isRtl } = useI18n();
  const { query, navigate } = useRouter();
  const { pushToast } = useToast();
  const prefersReduced = useReducedMotion();

  const countries = cmsState.countries;
  const sectionRef = useRef<HTMLElement | null>(null);
  const globeStageRef = useRef<HTMLDivElement | null>(null);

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
  const BASE_GLOBE_SCALE = 226;
  const [globeZoom, setGlobeZoom] = useState<number>(BASE_GLOBE_SCALE);
  const [autoSpin, setAutoSpin] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    return !reduced && (cmsState.siteConfig?.globeAutoSpinDefault ?? true);
  });
  const [isHoveringGlobe, setIsHoveringGlobe] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{ name: string; status: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [scrolledPastGlobe, setScrolledPastGlobe] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const spinRampRef = useRef(1);
  const zoomRafRef = useRef<number | null>(null);

  // Zero-code Quick Edit Country Modal & Spreadsheet Importer Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editEndorsed, setEditEndorsed] = useState(false);
  const [editDate, setEditDate] = useState("");
  const [editImplSteps, setEditImplSteps] = useState(false);
  const [editImplNote, setEditImplNote] = useState("");
  const [editHarm, setEditHarm] = useState(false);
  const [editHarmSummary, setEditHarmSummary] = useState("");
  const [editPopM, setEditPopM] = useState("");
  const [rawImportText, setRawImportText] = useState("");
  const [parsedImportRows, setParsedImportRows] = useState<ParsedCountryImportRow[]>([]);

  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    vx: number;
    vy: number;
    startRot: [number, number, number];
  } | null>(null);
  const animRafRef = useRef<number | null>(null);
  const globeSvgRef = useRef<SVGSVGElement | null>(null);
  const map2dSvgRef = useRef<SVGSVGElement | null>(null);

  // Scroll-linked smooth scale-down when moving away from the globe
  const { scrollYProgress } = useScroll({
    target: globeStageRef,
    offset: ["start end", "end start"],
  });
  const rawGlobeScale = useTransform(scrollYProgress, [0, 0.25, 0.72, 1], [0.9, 1, 1, 0.76]);
  const rawGlobeOpacity = useTransform(scrollYProgress, [0, 0.2, 0.78, 1], [0.88, 1, 1, 0.8]);
  const globeScale = useSpring(rawGlobeScale, { stiffness: 160, damping: 24 });
  const globeOpacity = useSpring(rawGlobeOpacity, { stiffness: 160, damping: 24 });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (standalone) return;
    setScrolledPastGlobe(latest > 0.84);
  });

  // Sync URL query updates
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

  // Auto-spin 3D globe gently while respecting reduced motion, country spotlight focus & hover
  useEffect(() => {
    if (
      viewMode !== "globe" ||
      !autoSpin ||
      prefersReduced ||
      spotlightOpen ||
      isHoveringGlobe ||
      editModalOpen ||
      importModalOpen
    ) {
      return;
    }
    const baseSpeed = cmsState.siteConfig?.globeSpinSpeed || 0.28;
    const id = window.setInterval(() => {
      if (!dragRef.current?.active) {
        spinRampRef.current = Math.min(1, spinRampRef.current + 0.08);
        setRotation(([lon, lat, roll]) => [
          (lon + baseSpeed * spinRampRef.current) % 360,
          lat + (DEFAULT_ROTATION[1] - lat) * 0.015,
          roll,
        ]);
      }
    }, 35);
    return () => window.clearInterval(id);
  }, [
    viewMode,
    autoSpin,
    prefersReduced,
    spotlightOpen,
    isHoveringGlobe,
    editModalOpen,
    importModalOpen,
    cmsState.siteConfig?.globeSpinSpeed,
  ]);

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
    }, 950);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    return () => {
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (zoomRafRef.current) cancelAnimationFrame(zoomRafRef.current);
    };
  }, []);

  const animateZoomTo = (targetZoom: number) => {
    if (prefersReduced) {
      setGlobeZoom(targetZoom);
      return;
    }
    if (zoomRafRef.current) cancelAnimationFrame(zoomRafRef.current);
    const startZoom = globeZoom;
    const startTime = performance.now();
    const duration = 460;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setGlobeZoom(startZoom + (targetZoom - startZoom) * ease);
      if (t < 1) zoomRafRef.current = requestAnimationFrame(step);
    };
    zoomRafRef.current = requestAnimationFrame(step);
  };

  const closeSpotlight = () => {
    setSpotlightOpen(false);
    setIsHoveringGlobe(false);
    spinRampRef.current = 0;
    animateZoomTo(BASE_GLOBE_SCALE);
  };

  const animateRotationTo = (targetLon: number, targetLat: number) => {
    if (prefersReduced) {
      setRotation([targetLon, targetLat, 0]);
      return;
    }
    if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
    const startRot = [...rotation];
    const startTime = performance.now();
    const duration = 520;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const dLon = ((((targetLon - startRot[0]) % 360) + 540) % 360) - 180;
      const dLat = targetLat - startRot[1];
      setRotation([startRot[0] + dLon * ease, startRot[1] + dLat * ease, 0]);
      if (t < 1) animRafRef.current = requestAnimationFrame(step);
    };
    animRafRef.current = requestAnimationFrame(step);
  };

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
    () =>
      geoOrthographic()
        .scale(globeZoom)
        .translate([470, 245])
        .clipAngle(90)
        .rotate(rotation),
    [rotation, globeZoom]
  );
  const path3D = useMemo(() => geoPath(projection3D), [projection3D]);

  const countryByIso = useMemo(() => {
    const m = new Map<string, CountryRecord>();
    for (const c of countries) {
      m.set(c.isoNumeric.padStart(3, "0"), c);
    }
    return m;
  }, [countries]);

  const selectedCentroidPoint = useMemo(() => {
    if (viewMode !== "globe" || !selectedRecord) return null;
    const feat = geoFeatures.find(
      (f) => String(f.id ?? "").padStart(3, "0") === selectedRecord.isoNumeric.padStart(3, "0")
    );
    if (!feat) return null;
    try {
      const centroid = geoCentroid(feat as unknown as GeoPermissibleObjects);
      const projected = projection3D(centroid);
      if (!projected || Number.isNaN(projected[0]) || Number.isNaN(projected[1])) return null;
      // Check if centroid is on front hemisphere
      const visible = path3D({ type: "Point", coordinates: centroid } as GeoPermissibleObjects);
      if (!visible) return null;
      return { x: projected[0], y: projected[1] };
    } catch {
      return null;
    }
  }, [viewMode, selectedRecord, geoFeatures, projection3D, path3D]);

  const isEndorsedAtStep = (rec: CountryRecord | undefined): boolean => {
    if (!rec || !rec.endorsed) return false;
    if (!rec.endorsedDate) return true;
    return rec.endorsedDate <= currentStep.isoCutoff;
  };

  // Real dataset & populationM-weighted calculations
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
    setSpotlightIdx(0);
    setSpotlightOpen(true);
    setIsHoveringGlobe(false);
    trackEvent("globe_country_click", { label: rec.name });
    onSelectCountry?.(rec);

    const targetFeat =
      feat ??
      geoFeatures.find(
        (f) => String(f.id ?? "").padStart(3, "0") === rec.isoNumeric.padStart(3, "0")
      );

    if (targetFeat && viewMode === "globe") {
      try {
        const [lon, lat] = geoCentroid(targetFeat as unknown as GeoPermissibleObjects);
        const bounds = geoBounds(targetFeat as unknown as GeoPermissibleObjects);
        const dLon = Math.abs(bounds[1][0] - bounds[0][0]);
        const dLat = Math.abs(bounds[1][1] - bounds[0][1]);
        const maxSpan = Math.max(dLon, dLat);
        const targetZoom = maxSpan < 8 ? 440 : maxSpan < 22 ? 355 : 295;
        if (!Number.isNaN(lon) && !Number.isNaN(lat)) {
          animateRotationTo(-lon, -lat);
          animateZoomTo(targetZoom);
        }
      } catch {
        // Ignore invalid centroids
      }
    }
  };

  // Build prioritized Spotlight Card Deck around the selected country pin
  const countryCards = useMemo(() => {
    const rec = selectedRecord;
    const cName = rec.name.toLowerCase();
    const aliases = [cName, ...(rec.atlasNames ?? []).map((a) => a.toLowerCase())];
    const matchesCountry = (text: string) => {
      const hay = text.toLowerCase();
      return aliases.some((a) => a.length >= 3 && hay.includes(a));
    };

    const cards: Array<{
      id: string;
      badge: string;
      tone: "sky" | "red" | "amber" | "ink";
      title: string;
      subtitle: string;
      body: string;
      ctaLabel?: string;
      ctaUrl?: string;
      internalTo?: string;
    }> = [];

    const endorsedNow = isEndorsedAtStep(rec);
    cards.push({
      id: `overview-${rec.isoNumeric}`,
      badge: endorsedNow
        ? `${pack.hero.endorsedBadge} (${rec.endorsedDate || "2022-11"})`
        : pack.hero.notEndorsedBadge,
      tone: rec.harmRecorded ? "red" : endorsedNow ? "sky" : "ink",
      title: rec.name,
      subtitle: `${pack.map.inspectorPopulation}: ${rec.populationM.toFixed(1)}M${
        rec.region ? ` · ${rec.region}` : ""
      }`,
      body: rec.harmRecorded
        ? `${rec.harmSummary} — ${rec.implementationNote}`
        : rec.implementationNote,
      ctaLabel: pack.hero.takeActionCountry,
      internalTo: `/take-action/parliamentarian?country=${encodeURIComponent(rec.name)}`,
    });

    // Stories & Case Studies linked to this country
    for (const cs of publishedCaseStudies) {
      if (matchesCountry(`${cs.country} ${cs.title} ${cs.summary}`)) {
        cards.push({
          id: `story-${cs.id}`,
          badge: `${cs.kind} · ${cs.date}`,
          tone: "amber",
          title: cs.title,
          subtitle: cs.sourceOrg,
          body: cs.summary,
          ctaLabel: pack.common.learnMore,
          internalTo: "/issue",
        });
      }
    }

    // News, Statements & Social Posts mentioning this country
    for (const item of publishedLatest) {
      if (matchesCountry(`${item.title} ${item.summary}`)) {
        cards.push({
          id: `lat-${item.id}`,
          badge: `${item.kind} · ${item.date}`,
          tone: "ink",
          title: item.title,
          subtitle: item.source,
          body: item.summary,
          ctaLabel: pack.latest.readSource,
          ctaUrl: item.url.startsWith("/") ? undefined : item.url,
          internalTo: item.url.startsWith("/") ? item.url : undefined,
        });
      }
    }

    for (const sp of publishedSocialPosts) {
      if (matchesCountry(sp.text)) {
        cards.push({
          id: `soc-${sp.id}`,
          badge: `${sp.platform} · ${sp.date}`,
          tone: "sky",
          title: sp.handle,
          subtitle: sp.organization,
          body: sp.text,
          ctaLabel: pack.latest.readSource,
          ctaUrl: sp.sourceUrl,
        });
      }
    }

    // Publications mentioning this country
    for (const pub of publishedPublications) {
      if (matchesCountry(`${pub.country} ${pub.title} ${pub.summary}`)) {
        cards.push({
          id: `pub-${pub.id}`,
          badge: `${pub.type} · ${pub.year}`,
          tone: "ink",
          title: pub.title,
          subtitle: pub.source,
          body: pub.summary,
          ctaLabel: pack.publications.readFindings,
          internalTo: `/publications/${pub.id}`,
        });
      }
    }

    // Active INEW Member Organisations in this country
    const countryMembers = publishedMembers.filter((m) => matchesCountry(m.country));
    if (countryMembers.length > 0 || rec.membersActive.length > 0) {
      const names =
        countryMembers.length > 0
          ? countryMembers.map((m) => m.name)
          : rec.membersActive;
      cards.push({
        id: `mem-${rec.isoNumeric}`,
        badge: `${names.length} INEW ${isRtl ? "عضو" : "Members"}`,
        tone: "amber",
        title: isRtl ? `أعضاء INEW في ${rec.name}` : `Active INEW Members in ${rec.name}`,
        subtitle: "Civil Society Coalition",
        body: names.join(" · "),
        ctaLabel: pack.about.seeAllMembers,
        internalTo: "/about#members",
      });
    }

    return cards;
  }, [
    selectedRecord,
    currentStep.isoCutoff,
    publishedCaseStudies,
    publishedLatest,
    publishedSocialPosts,
    publishedPublications,
    publishedMembers,
    pack,
    isRtl,
  ]);

  // Keyboard support for floating spotlight card deck
  useEffect(() => {
    if (!spotlightOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSpotlight();
      if (e.key === "ArrowRight") {
        setSpotlightIdx((i) => (i + 1) % Math.max(1, countryCards.length));
      }
      if (e.key === "ArrowLeft") {
        setSpotlightIdx(
          (i) => (i - 1 + Math.max(1, countryCards.length)) % Math.max(1, countryCards.length)
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spotlightOpen, countryCards.length]);

  const toggleLayer = (k: LayerKey) =>
    setLayers((prev) => ({ ...prev, [k]: !prev[k] }));

  const handleReset = () => {
    setLayers(DEFAULT_LAYERS);
    setStepIdx(TIMELINE_STEPS.length - 1);
    setPlaying(false);
    setViewMode("globe");
    setRotation(DEFAULT_ROTATION);
    setGlobeZoom(BASE_GLOBE_SCALE);
    setSpotlightOpen(false);
    setIsHoveringGlobe(false);
    setAutoSpin(Boolean(cmsState.siteConfig?.globeAutoSpinDefault ?? true) && !prefersReduced);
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
      // Clipboard may be restricted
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
    trackEvent("globe_export", { label: "svg" });
    pushToast({ variant: "success", title: `${pack.map.downloadSvg} ready` });
  };

  const openQuickEditCountry = () => {
    if (!user) switchRole("admin");
    setEditEndorsed(selectedRecord.endorsed);
    setEditDate(selectedRecord.endorsedDate || "2026-12");
    setEditImplSteps(selectedRecord.implementationSteps);
    setEditImplNote(selectedRecord.implementationNote);
    setEditHarm(selectedRecord.harmRecorded);
    setEditHarmSummary(selectedRecord.harmSummary);
    setEditPopM(String(selectedRecord.populationM));
    setEditModalOpen(true);
  };

  const openImportModal = () => {
    if (!user) switchRole("admin");
    setImportModalOpen(true);
  };

  const handleSaveQuickCountry = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateCountry(selectedRecord.isoNumeric, {
      endorsed: editEndorsed,
      endorsedDate: editEndorsed ? editDate.trim() || "2026-12" : "",
      implementationSteps: editImplSteps,
      implementationNote: editImplNote.trim(),
      harmRecorded: editHarm,
      harmSummary: editHarmSummary.trim(),
      populationM: Number(editPopM) || selectedRecord.populationM,
    });
    if (ok) setEditModalOpen(false);
  };

  const handleParseImport = (text: string) => {
    setRawImportText(text);
    setParsedImportRows(parseCountriesCsvOrJson(text));
  };

  const handleUploadSpreadsheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleParseImport(text);
  };

  const handleApplyBulkImport = () => {
    if (parsedImportRows.length === 0) return;
    const res = bulkImportCountries(parsedImportRows);
    if (res.matched > 0) {
      setImportModalOpen(false);
      setRawImportText("");
      setParsedImportRows([]);
    }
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

    let fill = viewMode === "globe" ? "#E7E3DA" : "#E5E2DA";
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

    const stroke = isSelected
      ? "#FFD357"
      : layers.members && hasMember
      ? viewMode === "globe"
        ? "#F59E0B"
        : "#B45309"
      : viewMode === "globe"
      ? "#0B2034"
      : "#FAF8F4";
    const strokeWidth = isSelected
      ? 2.4
      : layers.members && hasMember
      ? 1.7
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

  const progressRatio =
    TIMELINE_STEPS.length > 1 ? stepIdx / (TIMELINE_STEPS.length - 1) : 1;

  return (
    <section
      ref={sectionRef}
      id="map"
      aria-labelledby="map-heading"
      className="py-14 sm:py-20 border-t border-[#1C2124]/10 bg-white"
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
              className="inline-flex rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] p-1"
              role="group"
              aria-label="Map visualization mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === "globe"}
                onClick={() => setViewMode("globe")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "globe"
                    ? "bg-[#1C2124] text-[#FFD357] shadow-xs"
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
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "map2d"
                    ? "bg-[#1C2124] text-[#FFD357] shadow-xs"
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
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "table"
                    ? "bg-[#1C2124] text-[#FFD357] shadow-xs"
                    : "text-[#1C2124] hover:bg-[#FFF6DC]"
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pack.map.viewTable}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={openImportModal}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0369A1]/30 bg-[#E0F2FE]/60 px-3.5 py-2 text-xs font-bold text-[#075985] hover:bg-[#E0F2FE] transition-colors"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>{isRtl ? "إرفاق بيانات للكرة (CSV/Excel)" : "Attach / Update Data"}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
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
              onClick={() => {
                downloadCountriesCsv(countries);
                trackEvent("globe_export", { label: "csv" });
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1C2124] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2C3236] transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{pack.map.downloadCsv}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1C2124]/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>{pack.map.downloadSvg}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#1C2124]/15 bg-white px-3 py-2 text-xs font-semibold text-[#4B5358] hover:bg-[#FAF8F4] hover:text-[#1C2124] transition-colors"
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
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                  on
                    ? "bg-[#1C2124] text-white border-[#1C2124] shadow-xs"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Backgroundless 3D Globe / 2D Map / Table Stage */}
          <div ref={globeStageRef} className="lg:col-span-9 space-y-5">
            {viewMode === "table" ? (
              <div className="rounded-[28px] border border-[#1C2124]/12 bg-[#FAF8F4] p-4 sm:p-5 space-y-3">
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
                    className="w-full sm:max-w-xs min-h-[42px] rounded-2xl border border-[#1C2124]/15 bg-white px-4 py-1.5 text-sm text-[#1C2124] placeholder:text-[#4B5358]"
                  />
                  <span className="text-xs font-semibold text-[#4B5358] tabular-nums">
                    {pack.map.showingCount}: {filteredTableCountries.length} / {countries.length}
                  </span>
                </div>

                <div className="max-h-[480px] overflow-auto rounded-2xl border border-[#1C2124]/10 bg-white">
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
              <div>
                {/* Status + Keyboard Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5358] mb-2">
                  <span aria-live="polite" className="font-semibold text-[#1C2124]">
                    {hoveredInfo
                      ? `${hoveredInfo.name} — ${hoveredInfo.status}`
                      : pack.map.inspectorPrompt}
                  </span>

                  {viewMode === "globe" && (
                    <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(-22, 0)}
                        aria-label={pack.map.rotateLeft}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(22, 0)}
                        aria-label={pack.map.rotateRight}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(0, 15)}
                        aria-label={pack.map.rotateUp}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateGlobeBy(0, -15)}
                        aria-label={pack.map.rotateDown}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeSpotlight();
                          animateRotationTo(DEFAULT_ROTATION[0], DEFAULT_ROTATION[1]);
                        }}
                        aria-label={pack.map.resetGlobe}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3 text-[11px] font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>{pack.map.resetGlobe}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (spotlightOpen) {
                            closeSpotlight();
                            setAutoSpin(true);
                          } else {
                            setAutoSpin((s) => !s);
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#1C2124] px-3 text-[11px] font-bold text-[#FFD357]"
                      >
                        <RotateCw
                          className={`h-3 w-3 ${autoSpin && !spotlightOpen ? "animate-spin" : ""}`}
                          aria-hidden="true"
                        />
                        <span>
                          {spotlightOpen
                            ? isRtl
                              ? "متابعة الدوران"
                              : "Resume Spin"
                            : autoSpin
                            ? pack.map.autoSpinOn
                            : pack.map.autoSpinOff}
                        </span>
                      </button>
                      <span
                        className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold ${
                          spotlightOpen
                            ? "border-[#FFD357] bg-[#FFF6DC] text-[#1C2124]"
                            : autoSpin && !isHoveringGlobe
                            ? "border-[#15803D]/25 bg-[#F0FDF4] text-[#15803D]"
                            : "border-[#1C2124]/15 bg-white text-[#4B5358]"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            spotlightOpen
                              ? "bg-[#D97706]"
                              : autoSpin && !isHoveringGlobe
                              ? "bg-[#15803D] animate-pulse"
                              : "bg-[#6B7280]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {spotlightOpen
                            ? isRtl
                              ? `مقرب على ${selectedRecord.name}`
                              : `Focused: ${selectedRecord.name}`
                            : isHoveringGlobe
                            ? isRtl
                              ? "متوقف للمعاينة"
                              : "Hover Pause"
                            : autoSpin
                            ? isRtl
                              ? "يدور تلقائياً"
                              : "Spinning"
                            : isRtl
                            ? "متوقف"
                            : "Paused"}
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="relative">
                {spotlightOpen && (
                  <div className="mb-2 flex justify-center">
                    <button
                      type="button"
                      onClick={closeSpotlight}
                      aria-label="Clear country selection"
                      className="inline-flex items-center gap-2 rounded-full border border-[#1C2124]/20 bg-[#1C2124] px-4 py-1.5 text-xs font-bold text-[#FFD357] shadow-soft hover:bg-[#2C3236] transition-all"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isRtl
                          ? `إلغاء تحديد ${selectedRecord.name} ومتابعة الدوران`
                          : `Clear focus on ${selectedRecord.name} & resume globe`}
                      </span>
                    </button>
                  </div>
                )}
                {viewMode === "globe" ? (
                  /* TRANSPARENT FLOATING 3D GLOBE STAGE (NO BACKGROUND BOX) + SCROLL-LINKED SCALE MORPH */
                  <motion.div
                    style={
                      prefersReduced
                        ? undefined
                        : { scale: globeScale, opacity: globeOpacity }
                    }
                    className="relative flex flex-col items-center justify-center py-2 cursor-grab active:cursor-grabbing touch-none select-none origin-center"
                    onPointerDown={(e) => {
                      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
                      dragRef.current = {
                        active: true,
                        captured: false,
                        startX: e.clientX,
                        startY: e.clientY,
                        lastX: e.clientX,
                        lastY: e.clientY,
                        vx: 0,
                        vy: 0,
                        startRot: rotation,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragRef.current?.active) return;
                      const dx = e.clientX - dragRef.current.startX;
                      const dy = e.clientY - dragRef.current.startY;
                      if (!dragRef.current.captured) {
                        if (Math.hypot(dx, dy) <= 4) return;
                        dragRef.current.captured = true;
                        try {
                          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                        } catch {
                          // ignore synthetic pointer events
                        }
                      }
                      dragRef.current.vx = e.clientX - dragRef.current.lastX;
                      dragRef.current.vy = e.clientY - dragRef.current.lastY;
                      dragRef.current.lastX = e.clientX;
                      dragRef.current.lastY = e.clientY;
                      const [lon0, lat0, roll0] = dragRef.current.startRot;
                      const nextLat = Math.max(-65, Math.min(65, lat0 - dy * 0.35));
                      setRotation([lon0 + dx * 0.4, nextLat, roll0]);
                    }}
                    onPointerUp={() => {
                      if (!dragRef.current) return;
                      dragRef.current.active = false;
                      window.setTimeout(() => {
                        if (dragRef.current) dragRef.current.captured = false;
                      }, 0);
                      let vx = dragRef.current.vx * 0.45;
                      let vy = dragRef.current.vy * 0.35;
                      if (!prefersReduced && (Math.abs(vx) > 0.35 || Math.abs(vy) > 0.35)) {
                        const glide = () => {
                          vx *= 0.91;
                          vy *= 0.91;
                          setRotation(([lon, lat, roll]) => [
                            lon + vx,
                            Math.max(-65, Math.min(65, lat - vy)),
                            roll,
                          ]);
                          if (Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) {
                            animRafRef.current = requestAnimationFrame(glide);
                          }
                        };
                        animRafRef.current = requestAnimationFrame(glide);
                      }
                    }}
                    onPointerCancel={() => {
                      if (dragRef.current) dragRef.current.active = false;
                    }}
                  >
                    <svg
                      ref={globeSvgRef}
                      viewBox="0 0 940 490"
                      role="img"
                      aria-label={pack.map.heading}
                      data-globe-lon={Math.round(rotation[0])}
                      data-globe-zoom={Math.round(globeZoom)}
                      data-spotlight-open={spotlightOpen ? "true" : "false"}
                      onMouseLeave={() => {
                        setHoveredInfo(null);
                        setIsHoveringGlobe(false);
                      }}
                      onClick={(e) => {
                        if (
                          e.target === e.currentTarget &&
                          spotlightOpen &&
                          !dragRef.current?.captured
                        ) {
                          closeSpotlight();
                        }
                      }}
                      className="w-full h-auto block globe-halo"
                    >
                      <defs>
                        <clipPath id="globeViewportClip">
                          <circle cx="470" cy="245" r="228" />
                        </clipPath>
                        <filter id="selectedCountryGlow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#FFD357" floodOpacity="0.85" />
                        </filter>
                        <radialGradient id="oceanSphereGrad" cx="35%" cy="28%" r="72%">
                          <stop offset="0%" stopColor="#1E5F8A" />
                          <stop offset="48%" stopColor="#0E3452" />
                          <stop offset="85%" stopColor="#071E33" />
                          <stop offset="100%" stopColor="#04121F" />
                        </radialGradient>
                        <radialGradient id="atmosphereRim" cx="50%" cy="50%" r="54%">
                          <stop offset="86%" stopColor="#38BDF8" stopOpacity="0" />
                          <stop offset="96%" stopColor="#7DD3FC" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#FFD357" stopOpacity="0.18" />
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

                      {/* Soft atmospheric rim around floating sphere */}
                      <circle cx="470" cy="245" r="236" fill="url(#atmosphereRim)" className="pointer-events-none" />

                      {/* Fixed circular ocean viewport + click outside country to clear spotlight */}
                      <circle
                        cx="470"
                        cy="245"
                        r="228"
                        fill="url(#oceanSphereGrad)"
                        stroke="#38BDF8"
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                        onClick={() => {
                          if (spotlightOpen && !dragRef.current?.captured) {
                            closeSpotlight();
                          }
                        }}
                      />

                      <g clipPath="url(#globeViewportClip)">
                      <path
                        d={path3D(graticule as unknown as GeoPermissibleObjects) || ""}
                        fill="none"
                        stroke="#BAE6FD"
                        strokeOpacity={spotlightOpen ? "0.08" : "0.14"}
                        strokeWidth="0.6"
                        className="pointer-events-none"
                      />

                      <g>
                        {geoFeatures.map((feat, idx) => {
                          const iso = String(feat.id ?? "").padStart(3, "0");
                          const rec = countryByIso.get(iso);
                          const d = path3D(feat as unknown as GeoPermissibleObjects);
                          if (!d) return null;
                          const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } =
                            renderCountryStyles(rec);
                          const isSelected = Boolean(rec && rec.isoNumeric === selectedRecord.isoNumeric);
                          const isDimmed = spotlightOpen && !isSelected;
                          const labelName = rec?.name || feat.properties?.name || "State";
                          const statusDesc = rec
                            ? `${endorsed ? pack.hero.endorsedBadge : pack.hero.notEndorsedBadge}${
                                hasHarm ? ` · ${pack.hero.harmRecorded}` : ""
                              }${
                                hasMember ? ` · ${rec.membersActive.length} INEW` : ""
                              }`
                            : "UN state";

                          return (
                            <path
                              key={`${iso}-${idx}`}
                              d={d}
                              fill={fill}
                              fillOpacity={isDimmed ? 0.16 : 1}
                              stroke={isSelected && spotlightOpen ? "#FFD357" : stroke}
                              strokeOpacity={isDimmed ? 0.14 : 1}
                              strokeWidth={isSelected && spotlightOpen ? 2.4 : strokeWidth}
                              filter={isSelected && spotlightOpen ? "url(#selectedCountryGlow)" : undefined}
                              data-dimmed={isDimmed ? "true" : "false"}
                              tabIndex={rec ? 0 : undefined}
                              role={rec ? "button" : undefined}
                              aria-label={rec ? `${labelName}: ${statusDesc}` : undefined}
                              className={
                                rec
                                  ? "cursor-pointer transition-opacity duration-200 hover:opacity-85 focus:outline-none focus:stroke-[#FFD357] focus:stroke-[2.5]"
                                  : "transition-opacity duration-200"
                              }
                              onMouseEnter={() => {
                                setHoveredInfo({ name: labelName, status: statusDesc });
                                if (!spotlightOpen) setIsHoveringGlobe(true);
                              }}
                              onMouseLeave={() => {
                                setHoveredInfo(null);
                                setIsHoveringGlobe(false);
                              }}
                              onClick={() => {
                                if (dragRef.current?.captured) return;
                                if (spotlightOpen && !isSelected) {
                                  closeSpotlight();
                                  return;
                                }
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

                      {/* Animated pulse pin on active selected state */}
                      {selectedCentroidPoint && (
                        <g className="pointer-events-none">
                          <circle
                            cx={selectedCentroidPoint.x}
                            cy={selectedCentroidPoint.y}
                            r="12"
                            fill="none"
                            stroke="#FFD357"
                            strokeWidth="2"
                            strokeOpacity="0.85"
                          >
                            {!prefersReduced && (
                              <animate
                                attributeName="r"
                                values="5;16;5"
                                dur="2.2s"
                                repeatCount="indefinite"
                              />
                            )}
                            {!prefersReduced && (
                              <animate
                                attributeName="stroke-opacity"
                                values="0.9;0.1;0.9"
                                dur="2.2s"
                                repeatCount="indefinite"
                              />
                            )}
                          </circle>
                          <circle
                            cx={selectedCentroidPoint.x}
                            cy={selectedCentroidPoint.y}
                            r="4.5"
                            fill="#FFD357"
                            stroke="#1C2124"
                            strokeWidth="1.5"
                          />
                        </g>
                      )}
                      </g>
                    </svg>

                    {/* Soft elliptical floor shadow so the Earth genuinely floats */}
                    <div
                      aria-hidden="true"
                      className="globe-float-shadow -mt-3 h-5 w-64 sm:w-80 rounded-full"
                    />
                  </motion.div>
                ) : (
                  <div className="rounded-[28px] border border-[#1C2124]/12 bg-[#FAF8F4] p-2 sm:p-3">
                    <svg
                      ref={map2dSvgRef}
                      viewBox="0 0 940 480"
                      role="img"
                      aria-label={pack.map.heading}
                      className="w-full h-auto block select-none rounded-2xl"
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
                      <rect
                        x="0"
                        y="0"
                        width="940"
                        height="480"
                        rx="16"
                        fill="#F2EFE8"
                        onClick={() => {
                          if (spotlightOpen) closeSpotlight();
                        }}
                      />
                      <g
                        style={(() => {
                          if (!spotlightOpen) return undefined;
                          const sf = geoFeatures.find(
                            (f) =>
                              String(f.id ?? "").padStart(3, "0") ===
                              selectedRecord.isoNumeric.padStart(3, "0")
                          );
                          if (!sf) return undefined;
                          const c = path2D.centroid(sf as unknown as GeoPermissibleObjects);
                          if (!c || Number.isNaN(c[0]) || Number.isNaN(c[1])) return undefined;
                          return {
                            transform: `translate(470px, 240px) scale(1.75) translate(${-c[0]}px, ${-c[1]}px)`,
                            transition: "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
                          };
                        })()}
                      >
                        {geoFeatures.map((feat, idx) => {
                          const iso = String(feat.id ?? "").padStart(3, "0");
                          const rec = countryByIso.get(iso);
                          const d = path2D(feat as unknown as GeoPermissibleObjects) || "";
                          const { fill, stroke, strokeWidth, endorsed, hasHarm, hasMember } =
                            renderCountryStyles(rec);
                          const isSelected = Boolean(rec && rec.isoNumeric === selectedRecord.isoNumeric);
                          const isDimmed = spotlightOpen && !isSelected;
                          const labelName = rec?.name || feat.properties?.name || "State";
                          const statusDesc = rec
                            ? `${endorsed ? pack.hero.endorsedBadge : pack.hero.notEndorsedBadge}${
                                hasHarm ? ` · ${pack.hero.harmRecorded}` : ""
                              }${
                                hasMember ? ` · ${rec.membersActive.length} INEW` : ""
                              }`
                            : "UN state";

                          return (
                            <path
                              key={`${iso}-${idx}`}
                              d={d}
                              fill={fill}
                              fillOpacity={isDimmed ? 0.16 : 1}
                              stroke={isSelected && spotlightOpen ? "#1C2124" : stroke}
                              strokeOpacity={isDimmed ? 0.14 : 1}
                              strokeWidth={isSelected && spotlightOpen ? 2.4 : strokeWidth}
                              data-dimmed={isDimmed ? "true" : "false"}
                              tabIndex={rec ? 0 : undefined}
                              role={rec ? "button" : undefined}
                              aria-label={rec ? `${labelName}: ${statusDesc}` : undefined}
                              className={
                                rec
                                  ? "cursor-pointer transition-opacity duration-200 hover:opacity-85 focus:outline-none focus:stroke-[#1C2124] focus:stroke-[2.5]"
                                  : "transition-opacity duration-200"
                              }
                              onMouseEnter={() =>
                                setHoveredInfo({ name: labelName, status: statusDesc })
                              }
                              onMouseLeave={() => setHoveredInfo(null)}
                              onClick={() => {
                                if (spotlightOpen && !isSelected) {
                                  closeSpotlight();
                                  return;
                                }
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
                  </div>
                )}

                {/* DESKTOP PIN-ANCHORED FLOATING MULTI-CARD SPOTLIGHT DECK (3D GLOBE & 2D MAP) */}
                <AnimatePresence>
                  {spotlightOpen && countryCards.length > 0 && (() => {
                    const safeIdx = Math.min(spotlightIdx, countryCards.length - 1);
                    const card = countryCards[safeIdx];
                    const pinOnRight = selectedCentroidPoint ? selectedCentroidPoint.x > 490 : false;
                    return (
                      <motion.aside
                        key={`spotlight-${selectedRecord.isoNumeric}`}
                        aria-label={`${selectedRecord.name} spotlight card`}
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 8 }}
                        transition={{ type: "spring", stiffness: 280, damping: 24 }}
                        onPointerDown={(e) => e.stopPropagation()}
                        className={`hidden lg:flex flex-col justify-between absolute top-6 z-30 w-[330px] rounded-[26px] border border-[#1C2124]/15 bg-white/95 backdrop-blur-md p-4 shadow-floating select-text cursor-default ${
                          pinOnRight ? "start-4" : "end-4"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                card.tone === "red"
                                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                                  : card.tone === "sky"
                                  ? "bg-[#E0F2FE] text-[#075985]"
                                  : card.tone === "amber"
                                  ? "bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]"
                                  : "bg-[#1C2124] text-[#FFD357]"
                              }`}
                            >
                              {card.badge}
                            </span>
                            <button
                              type="button"
                              onClick={closeSpotlight}
                              aria-label="Close country spotlight"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B5358] hover:bg-[#FAF8F4]"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <h4 className="mt-2 font-editorial text-lg font-bold text-[#1C2124] leading-snug">
                            {card.title}
                          </h4>
                          <div className="mt-0.5 text-[11px] font-semibold text-[#0369A1]">
                            {card.subtitle}
                          </div>
                          <p className="mt-2 line-clamp-4 text-xs text-[#2C3236] leading-relaxed">
                            {card.body}
                          </p>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#1C2124]/10 flex items-center justify-between gap-2">
                          {countryCards.length > 1 ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setSpotlightIdx(
                                    (i) => (i - 1 + countryCards.length) % countryCards.length
                                  )
                                }
                                aria-label="Previous spotlight card"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                              >
                                <ChevronLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
                              </button>
                              <span className="text-[11px] font-bold text-[#4B5358] tabular-nums px-1">
                                {safeIdx + 1} / {countryCards.length}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSpotlightIdx((i) => (i + 1) % countryCards.length)
                                }
                                aria-label="Next spotlight card"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                              >
                                <ChevronRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#4B5358]">
                              1 / 1
                            </span>
                          )}

                          {card.internalTo ? (
                            <button
                              type="button"
                              onClick={() => navigate(card.internalTo!)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1C2124] px-3 py-1.5 text-[11px] font-bold text-[#FFD357] hover:bg-[#2C3236]"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight className="h-3 w-3 rtl-flip" aria-hidden="true" />
                            </button>
                          ) : card.ctaUrl ? (
                            <a
                              href={card.ctaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-[#1C2124] px-3 py-1.5 text-[11px] font-bold text-[#FFD357] hover:bg-[#2C3236]"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight className="h-3 w-3 rtl-flip" aria-hidden="true" />
                            </a>
                          ) : null}
                        </div>
                      </motion.aside>
                    );
                  })()}
                </AnimatePresence>
                </div>

                {/* LARGE BROADCAST-GRADE INTERACTIVE TIMELINE DECK */}
                <div className="mt-5 rounded-[28px] border border-[#1C2124]/12 bg-[#FAF8F4] p-5 sm:p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
                        {pack.map.timelineLabel}
                      </div>
                      <div className="mt-0.5 font-editorial text-lg sm:text-xl font-bold text-[#1C2124]">
                        {currentStep.label}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-3 rounded-full border border-[#1C2124]/12 bg-white px-4 py-2 text-xs font-bold text-[#1C2124] shadow-2xs tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-[#0369A1]">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#0369A1]" />
                        {totalStatesEndorsed} {isRtl ? "دولة مؤيدة" : "States"} ({statesPct}%)
                      </span>
                      <span className="text-[#1C2124]/25">·</span>
                      <span className="text-[#B45309]">
                        {popPct}% {isRtl ? "سكان العالم" : "World Pop."}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (!playing && stepIdx >= TIMELINE_STEPS.length - 1) setStepIdx(0);
                        setPlaying((p) => !p);
                      }}
                      aria-label={playing ? pack.map.pause : pack.map.play}
                      className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1C2124] text-[#FFD357] hover:bg-[#2C3236] shadow-soft transition-transform active:scale-95"
                    >
                      {playing && !prefersReduced && (
                        <span className="absolute inset-0 rounded-full border-2 border-[#FFD357] animate-ping opacity-40" />
                      )}
                      {playing ? (
                        <Pause className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Play className="h-5 w-5 ms-0.5" aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      {/* Large Track + Clickable Milestone Nodes */}
                      <div className="relative pt-2 pb-1">
                        <div className="h-3.5 w-full rounded-full bg-[#E4DFD4] overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-[#FFD357] via-[#F59E0B] to-[#0369A1]"
                            initial={false}
                            animate={{ width: `${Math.max(4, progressRatio * 100)}%` }}
                            transition={{ type: "spring", stiffness: 210, damping: 26 }}
                          />
                        </div>

                        <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
                          {TIMELINE_STEPS.map((st, idx) => {
                            const active = idx === stepIdx;
                            const passed = idx <= stepIdx;
                            return (
                              <button
                                key={st.isoCutoff}
                                type="button"
                                onClick={() => {
                                  setPlaying(false);
                                  setStepIdx(idx);
                                }}
                                className={`group flex flex-col items-start sm:items-center gap-1 rounded-2xl border px-2.5 py-2 text-start sm:text-center transition-all ${
                                  active
                                    ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357] shadow-xs"
                                    : passed
                                    ? "border-[#0369A1]/30 bg-white text-[#1C2124] hover:border-[#1C2124]"
                                    : "border-[#1C2124]/10 bg-white/70 text-[#4B5358] hover:bg-white"
                                }`}
                              >
                                <span className="text-[11px] font-bold leading-tight">
                                  {SHORT_MILESTONE_LABELS[st.isoCutoff] ?? st.isoCutoff}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold tabular-nums ${
                                    active ? "text-white/85" : "text-[#0369A1]"
                                  }`}
                                >
                                  {st.headlineCount} {isRtl ? "دولة" : "states"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right/End KPI Donuts + State Inspector (2-column on Tablet, stacked on Mobile & Desktop) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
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
            </div>

            {/* Selected State Profile Card */}
            <div className="rounded-[28px] border border-[#1C2124]/15 bg-[#1C2124] p-5 text-white shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#FFD357]">
                  {pack.map.inspectorTitle}
                </div>
                <button
                  type="button"
                  onClick={openQuickEditCountry}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#FFD357] hover:bg-white/20 transition-colors"
                >
                  <Edit3 className="h-3 w-3" aria-hidden="true" />
                  <span>{isRtl ? "تعديل البيانات" : "Edit State"}</span>
                </button>
              </div>
              <h3 className="mt-1.5 font-editorial text-2xl font-bold text-white">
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
                <div className="mt-2.5 rounded-2xl border border-red-400/25 bg-red-950/35 p-2.5 text-xs text-red-100 leading-relaxed">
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
                className="mt-4 flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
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

      {/* MOBILE & TABLET TOUCH BOTTOM-SHEET FOR COUNTRY MULTI-CARD SPOTLIGHT */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {spotlightOpen && countryCards.length > 0 && (() => {
              const safeIdx = Math.min(spotlightIdx, countryCards.length - 1);
              const card = countryCards[safeIdx];
              return (
                <motion.div
                  key={`mob-spotlight-${selectedRecord.isoNumeric}`}
                  initial={prefersReduced ? { opacity: 1 } : { y: "100%" }}
                  animate={{ y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { y: "100%" }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  className="lg:hidden fixed inset-x-3 bottom-20 z-[60] rounded-[26px] border border-[#1C2124]/18 bg-white/95 backdrop-blur-md p-4 shadow-floating"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 text-[11px] font-bold text-[#1C2124]">
                      {card.badge}
                    </span>
                    <button
                      type="button"
                      onClick={closeSpotlight}
                      aria-label="Close country spotlight"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF8F4] text-[#1C2124]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <h4 className="mt-2 font-editorial text-lg font-bold text-[#1C2124]">
                    {card.title}
                  </h4>
                  <p className="mt-1 line-clamp-3 text-xs text-[#2C3236] leading-relaxed">
                    {card.body}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-2.5">
                    {countryCards.length > 1 ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSpotlightIdx(
                              (i) => (i - 1 + countryCards.length) % countryCards.length
                            )
                          }
                          aria-label="Previous card"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4]"
                        >
                          <ChevronLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
                        </button>
                        <span className="text-xs font-bold tabular-nums">
                          {safeIdx + 1} / {countryCards.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSpotlightIdx((i) => (i + 1) % countryCards.length)}
                          aria-label="Next card"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C2124]/15 bg-[#FAF8F4]"
                        >
                          <ChevronRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-[#4B5358]">1 / 1</span>
                    )}
                    <button
                      type="button"
                      onClick={openQuickEditCountry}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isRtl ? "تعديل" : "Edit"}</span>
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>,
          document.body
        )}

      {/* Floating Mini-Globe Dock when user scrolls away from the 3D Globe */}
      <AnimatePresence>
        {!standalone && scrolledPastGlobe && (
          <motion.button
            type="button"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={() => sectionRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="fixed bottom-20 md:bottom-5 start-4 md:start-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#1C2124]/20 bg-white/95 backdrop-blur-md px-3.5 py-2 text-xs font-bold text-[#1C2124] shadow-floating hover:bg-[#FFF6DC] transition-colors"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0E3452] text-[#FFD357]">
              <Globe className={`h-4 w-4 ${prefersReduced ? "" : "animate-spin"}`} style={{ animationDuration: "14s" }} aria-hidden="true" />
            </span>
            <span className="tabular-nums">
              {totalStatesEndorsed} {isRtl ? "دولة · العودة للكرة" : "States · Back to Globe"}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Zero-Code Inline Country Quick-Edit Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`${isRtl ? "تعديل بيانات الدولة على الكرة الأرضية" : "Edit State Data"} — ${selectedRecord.name}`}
        subtitle={
          isRtl
            ? "تعديل فوري وسهل بدون برمجة — ينعكس مباشرة على الكرة الأرضية وعداد النسب."
            : "Update endorsement status, dates, harm record, or policy notes with zero code."
        }
        size="md"
      >
        <form onSubmit={handleSaveQuickCountry} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-3 text-sm font-semibold text-[#1C2124] cursor-pointer">
              <input
                type="checkbox"
                checked={editEndorsed}
                onChange={(e) => setEditEndorsed(e.target.checked)}
                className="h-4 w-4 accent-[#0369A1]"
              />
              <span>{isRtl ? "مؤيدة للإعلان السياسي" : "Endorsed Declaration"}</span>
            </label>
            <label className="flex items-center gap-2.5 rounded-2xl border border-[#1C2124]/15 bg-[#FAF8F4] p-3 text-sm font-semibold text-[#1C2124] cursor-pointer">
              <input
                type="checkbox"
                checked={editImplSteps}
                onChange={(e) => setEditImplSteps(e.target.checked)}
                className="h-4 w-4 accent-[#15803D]"
              />
              <span>{isRtl ? "اتخذت خطوات تنفيذية" : "Implementation Steps Taken"}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#4B5358] mb-1">
                {isRtl ? "تاريخ التأييد (YYYY-MM)" : "Endorsed Date (YYYY-MM)"}
              </label>
              <input
                type="text"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                disabled={!editEndorsed}
                placeholder="2026-12"
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124] disabled:bg-[#F3EFE6]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4B5358] mb-1">
                {isRtl ? "عدد السكان (بالمليون)" : "Population (Millions)"}
              </label>
              <input
                type="number"
                step="0.1"
                value={editPopM}
                onChange={(e) => setEditPopM(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5358] mb-1">
              {isRtl ? "ملاحظة التنفيذ والسياسات" : "Implementation & Policy Note"}
            </label>
            <textarea
              rows={3}
              value={editImplNote}
              onChange={(e) => setEditImplNote(e.target.value)}
              className="w-full rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
            />
          </div>

          <label className="flex items-center gap-2.5 rounded-2xl border border-[#B91C1C]/20 bg-red-50/50 p-3 text-sm font-semibold text-[#B91C1C] cursor-pointer">
            <input
              type="checkbox"
              checked={editHarm}
              onChange={(e) => setEditHarm(e.target.checked)}
              className="h-4 w-4 accent-[#B91C1C]"
            />
            <span>{isRtl ? "سُجّل ضرر مدني بالمتفجرات" : "Civilian Harm Recorded"}</span>
          </label>

          {editHarm && (
            <div>
              <label className="block text-xs font-bold text-[#4B5358] mb-1">
                {isRtl ? "ملخص الضرر المدني" : "Harm Summary"}
              </label>
              <input
                type="text"
                value={editHarmSummary}
                onChange={(e) => setEditHarmSummary(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="min-h-[42px] rounded-full border border-[#1C2124]/20 px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FAF8F4]"
            >
              {pack.common.close}
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{isRtl ? "حفظ على الكرة الأرضية" : "Save to 3D Globe"}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Zero-Code Attach CSV / Excel / JSON Data to 3D Globe Modal */}
      <Modal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title={isRtl ? "إرفاق وتحديث بيانات الكرة الأرضية (بدون برمجة)" : "Attach & Update 3D Globe Data (Zero-Code)"}
        subtitle={
          isRtl
            ? "نزّل قالب Excel/CSV، عدّل أي صفوف، ثم ارفع الملف أو الصق الصفوف هنا لتحديث الكرة فوراً."
            : "Download the Excel/CSV template, edit states, then upload a .csv/.json file or paste spreadsheet rows directly."
        }
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-3.5">
            <button
              type="button"
              onClick={() => downloadCountriesCsv(countries)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1C2124] px-4 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRtl ? "1. تنزيل قالب CSV (194 دولة)" : "1. Download 194-State CSV Template"}</span>
            </button>

            <label className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0369A1]/30 bg-white px-4 py-1.5 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]/40 cursor-pointer">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRtl ? "2. رفع ملف CSV / JSON" : "2. Upload .CSV / .JSON File"}</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt,.json"
                onChange={handleUploadSpreadsheet}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                handleParseImport(
                  `Country,Endorsed,Endorsed_Date,Implementation_Steps,Harm_Recorded,Implementation_Note\nEgypt,Yes,2026-12,Yes,No,National focal point designated in demo update.`
                )
              }
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              <span>{isRtl ? "تجربة مثال جاهز" : "Load Sample Row"}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5358] mb-1.5">
              {isRtl
                ? "أو الصق صفوفاً من Excel / Google Sheets مباشرة:"
                : "Or paste rows directly from Excel / Google Sheets / CSV:"}
            </label>
            <textarea
              rows={6}
              dir="ltr"
              value={rawImportText}
              onChange={(e) => handleParseImport(e.target.value)}
              placeholder={"Country,Endorsed,Endorsed_Date,Implementation_Steps,Harm_Recorded,Implementation_Note\nEgypt,Yes,2026-12,Yes,No,Policy review initiated"}
              className="w-full rounded-2xl border border-[#1C2124]/20 bg-white p-3 font-mono text-xs text-[#1C2124]"
            />
          </div>

          {parsedImportRows.length > 0 && (
            <div className="rounded-2xl border border-[#15803D]/25 bg-emerald-50/60 p-3 text-xs text-[#1C2124]">
              <strong>
                {isRtl
                  ? `تمت قراءة ${parsedImportRows.length} صفاً جاهزاً للتطبيق:`
                  : `Ready to apply ${parsedImportRows.length} row(s):`}
              </strong>{" "}
              {parsedImportRows
                .slice(0, 5)
                .map((r) => `${r.identifier} (${r.endorsed === true ? "Endorsed" : r.endorsed === false ? "Not endorsed" : "Update"})`)
                .join(" · ")}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportModalOpen(false)}
              className="min-h-[42px] rounded-full border border-[#1C2124]/20 px-4 py-2 text-xs font-bold text-[#1C2124]"
            >
              {pack.common.close}
            </button>
            <button
              type="button"
              disabled={parsedImportRows.length === 0}
              onClick={handleApplyBulkImport}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{isRtl ? "تطبيق التعديلات على الكرة" : "Apply to 3D Globe"}</span>
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
