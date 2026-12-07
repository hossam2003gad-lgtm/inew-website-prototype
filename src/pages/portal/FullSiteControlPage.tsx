import { useEffect, useState } from "react";
import {
  Calendar,
  ExternalLink,
  FilePlus2,
  FileText,
  Globe2,
  History,
  LayoutTemplate,
  Palette,
  RotateCcw,
  Save,
  Share2,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Tabs, type TabItem } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { CONTROLLABLE_PUBLIC_ROUTES } from "../../data/siteControlDefaults";
import type {
  CommitmentArea,
  ConferenceItem,
  CustomPageItem,
  HistoryMilestone,
  PageContentOverride,
  SiteGlobalConfig,
  SocialAccount,
  WorkflowStatus,
} from "../../types/cms";
import {
  MultilingualLocalizedInput,
  PortalHero,
  RestrictedNotice,
  WorkflowBadge,
} from "./portalShared";

type SiteControlTab = "brand" | "pages" | "declaration" | "social" | "custom";
type DeclarationSubTab = "commitments" | "conferences" | "history";

export default function FullSiteControlPage() {
  const { can } = useAuth();
  const {
    cmsState,
    resetCounter,
    updateSiteConfig,
    resetSiteTheme,
    updatePageOverride,
    clearPageOverride,
    upsertCommitmentArea,
    deleteCommitmentArea,
    upsertConference,
    deleteConference,
    upsertHistoryMilestone,
    deleteHistoryMilestone,
    upsertSocialAccount,
    deleteSocialAccount,
    upsertCustomPage,
    deleteCustomPage,
  } = useCms();
  const { isRtl } = useI18n();
  const { query, navigate } = useRouter();

  const canManage = can("manage_sections");

  const [activeTab, setActiveTab] = useState<SiteControlTab>(() => {
    const t = query.get("tab");
    if (t === "pages" || t === "declaration" || t === "social" || t === "custom") {
      return t;
    }
    return "brand";
  });

  // ── TAB 1: BRAND, THEME & FEATURE SWITCHES ───────────────────────────────────
  const [configDraft, setConfigDraft] = useState<SiteGlobalConfig>(cmsState.siteConfig);

  useEffect(() => {
    setConfigDraft(cmsState.siteConfig);
  }, [cmsState.siteConfig, resetCounter]);

  useEffect(() => {
    const t = query.get("tab");
    if (
      t === "brand" ||
      t === "pages" ||
      t === "declaration" ||
      t === "social" ||
      t === "custom"
    ) {
      setActiveTab(t);
    }
    const r = query.get("route");
    if (r && CONTROLLABLE_PUBLIC_ROUTES.some((item) => item.route === r)) {
      setSelectedRoute(r);
    }
  }, [query]);

  const handleSaveGlobalConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    updateSiteConfig(configDraft);
  };

  // ── TAB 2: ALL PUBLIC PAGES OVERRIDES ────────────────────────────────────────
  const [selectedRoute, setSelectedRoute] = useState<string>(() => {
    const r = query.get("route");
    return r && CONTROLLABLE_PUBLIC_ROUTES.some((item) => item.route === r)
      ? r
      : CONTROLLABLE_PUBLIC_ROUTES[0].route;
  });

  const [pageDraft, setPageDraft] = useState<PageContentOverride>(() => ({
    route: selectedRoute,
    kicker: cmsState.pageOverrides[selectedRoute]?.kicker ?? "",
    heading: cmsState.pageOverrides[selectedRoute]?.heading ?? "",
    intro: cmsState.pageOverrides[selectedRoute]?.intro ?? "",
    noticeBanner: cmsState.pageOverrides[selectedRoute]?.noticeBanner ?? "",
  }));

  useEffect(() => {
    const existing = cmsState.pageOverrides[selectedRoute];
    setPageDraft({
      route: selectedRoute,
      kicker: existing?.kicker ?? "",
      heading: existing?.heading ?? "",
      intro: existing?.intro ?? "",
      noticeBanner: existing?.noticeBanner ?? "",
    });
  }, [selectedRoute, cmsState.pageOverrides, resetCounter]);

  const handleSavePageOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    updatePageOverride(selectedRoute, {
      route: selectedRoute,
      kicker: pageDraft.kicker?.trim() || undefined,
      heading: pageDraft.heading?.trim() || undefined,
      intro: pageDraft.intro?.trim() || undefined,
      noticeBanner: pageDraft.noticeBanner?.trim() || undefined,
    });
  };

  // ── TAB 3: DECLARATION, CONFERENCES & HISTORY ────────────────────────────────
  const [declSub, setDeclSub] = useState<DeclarationSubTab>("commitments");

  // Commitment Area form
  const [areaId, setAreaId] = useState<string | null>(
    cmsState.commitmentAreas[0]?.id ?? null
  );
  const selectedArea =
    cmsState.commitmentAreas.find((a) => a.id === areaId) ??
    cmsState.commitmentAreas[0];
  const [areaDraft, setAreaDraft] = useState<CommitmentArea>(() => ({
    id: selectedArea?.id ?? `area-${Date.now()}`,
    number: selectedArea?.number ?? "01",
    title: selectedArea?.title ?? "",
    summary: selectedArea?.summary ?? "",
    declarationText: selectedArea?.declarationText ?? "",
    inPractice: selectedArea?.inPractice ?? "",
    goodImplementation: selectedArea?.goodImplementation ?? "",
    stateExamples: selectedArea?.stateExamples ?? "",
    monitorSurvey: selectedArea?.monitorSurvey ?? "",
    inewAsk: selectedArea?.inewAsk ?? "",
    unodaRepoUrl: selectedArea?.unodaRepoUrl ?? "",
  }));

  const loadAreaIntoForm = (area: CommitmentArea) => {
    setAreaId(area.id);
    setAreaDraft({ ...area });
  };

  const handleNewArea = () => {
    setAreaId(null);
    setAreaDraft({
      id: `area-${Date.now()}`,
      number: String(cmsState.commitmentAreas.length + 1).padStart(2, "0"),
      title: "",
      summary: "",
      declarationText: "",
      inPractice: "",
      goodImplementation: "",
      stateExamples: "",
      monitorSurvey: "",
      inewAsk: "",
      unodaRepoUrl: "",
    });
  };

  // Conferences form
  const [editingConfId, setEditingConfId] = useState<string | null>(null);
  const [confTitle, setConfTitle] = useState("");
  const [confDates, setConfDates] = useState("");
  const [confLocation, setConfLocation] = useState("");
  const [confOrganizers, setConfOrganizers] = useState("");
  const [confSummary, setConfSummary] = useState("");
  const [confOutcomes, setConfOutcomes] = useState("");

  const loadConfIntoForm = (c: ConferenceItem) => {
    setEditingConfId(c.id);
    setConfTitle(c.title);
    setConfDates(c.dates);
    setConfLocation(c.location);
    setConfOrganizers(c.organizers);
    setConfSummary(c.summary);
    setConfOutcomes(c.outcomes.join("\n"));
  };

  const resetConfForm = () => {
    setEditingConfId(null);
    setConfTitle("");
    setConfDates("");
    setConfLocation("");
    setConfOrganizers("");
    setConfSummary("");
    setConfOutcomes("");
  };

  // History Timeline form
  const [editingHistIdx, setEditingHistIdx] = useState<number | null>(null);
  const [histYear, setHistYear] = useState("");
  const [histTitle, setHistTitle] = useState("");
  const [histBody, setHistBody] = useState("");
  const [histRole, setHistRole] = useState("INEW Secretariat");

  const loadHistIntoForm = (m: HistoryMilestone, idx: number) => {
    setEditingHistIdx(idx);
    setHistYear(m.year);
    setHistTitle(m.title);
    setHistBody(m.body);
    setHistRole(m.role);
  };

  const resetHistForm = () => {
    setEditingHistIdx(null);
    setHistYear("");
    setHistTitle("");
    setHistBody("");
    setHistRole("INEW Secretariat");
  };

  // ── TAB 4: SOCIAL CHANNELS ───────────────────────────────────────────────────
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [socOrg, setSocOrg] = useState<"INEW" | "EWM">("INEW");
  const [socPlatform, setSocPlatform] =
    useState<SocialAccount["platform"]>("Bluesky");
  const [socHandle, setSocHandle] = useState("");
  const [socDisplayName, setSocDisplayName] = useState("");
  const [socUrl, setSocUrl] = useState("");
  const [socFollowers, setSocFollowers] = useState<string>("");
  const [socNote, setSocNote] = useState("Verified official account");

  const loadSocialIntoForm = (acc: SocialAccount) => {
    setEditingSocialId(acc.id);
    setSocOrg(acc.org);
    setSocPlatform(acc.platform);
    setSocHandle(acc.handle);
    setSocDisplayName(acc.displayName ?? "");
    setSocUrl(acc.url);
    setSocFollowers(acc.followers ? String(acc.followers) : "");
    setSocNote(acc.statusNote);
  };

  const resetSocialForm = () => {
    setEditingSocialId(null);
    setSocOrg("INEW");
    setSocPlatform("Bluesky");
    setSocHandle("");
    setSocDisplayName("");
    setSocUrl("");
    setSocFollowers("");
    setSocNote("Verified official account");
  };

  // ── TAB 5: CUSTOM PAGES BUILDER (/p/:slug) ──────────────────────────────────
  const [editingCustomId, setEditingCustomId] = useState<string | null>(null);
  const [cpSlug, setCpSlug] = useState("");
  const [cpKicker, setCpKicker] = useState("");
  const [cpTitle, setCpTitle] = useState("");
  const [cpSubtitle, setCpSubtitle] = useState("");
  const [cpBody, setCpBody] = useState("");
  const [cpCtaLabel, setCpCtaLabel] = useState("");
  const [cpCtaTo, setCpCtaTo] = useState("/take-action");
  const [cpStatus, setCpStatus] = useState<WorkflowStatus>("published");

  const loadCustomIntoForm = (p: CustomPageItem) => {
    setEditingCustomId(p.id);
    setCpSlug(p.slug);
    setCpKicker(p.kicker);
    setCpTitle(p.title);
    setCpSubtitle(p.subtitle);
    setCpBody(p.body);
    setCpCtaLabel(p.ctaLabel ?? "");
    setCpCtaTo(p.ctaTo ?? "/take-action");
    setCpStatus(p.status);
  };

  const resetCustomForm = () => {
    setEditingCustomId(null);
    setCpSlug("");
    setCpKicker("");
    setCpTitle("");
    setCpSubtitle("");
    setCpBody("");
    setCpCtaLabel("");
    setCpCtaTo("/take-action");
    setCpStatus("published");
  };

  const tabs: TabItem[] = [
    {
      id: "brand",
      label: isRtl ? "الهوية والألوان والمفاتيح" : "Brand, Theme & Switches",
      icon: <Palette className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "pages",
      label: isRtl
        ? `كل صفحات الموقع (${CONTROLLABLE_PUBLIC_ROUTES.length})`
        : `All Public Pages (${CONTROLLABLE_PUBLIC_ROUTES.length})`,
      icon: <LayoutTemplate className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "declaration",
      label: isRtl ? "الإعلان والمؤتمرات والتاريخ" : "Declaration, Conferences & History",
      icon: <Globe2 className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "social",
      label: isRtl
        ? `حسابات التواصل (${cmsState.socialAccounts.length})`
        : `Social Channels (${cmsState.socialAccounts.length})`,
      icon: <Share2 className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "custom",
      label: isRtl
        ? `صفحات مخصصة /p/ (${cmsState.customPages.length})`
        : `Custom Pages (${cmsState.customPages.length})`,
      icon: <FilePlus2 className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
  ];

  const routeMeta =
    CONTROLLABLE_PUBLIC_ROUTES.find((r) => r.route === selectedRoute) ??
    CONTROLLABLE_PUBLIC_ROUTES[0];

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow={isRtl ? "مركز التحكم الشامل بدون برمجة" : "Full-Site Master Control Console"}
        title={isRtl ? "التحكم الشامل في كل الموقع" : "Full-Site Control Studio"}
        subtitle={
          isRtl
            ? "تحكم فوري بهوية الموقع، الألوان، تفعيل/تعطيل الميزات، محتوى كل الصفحات العامة، مجالات الإعلان السياسي، حسابات التواصل، وبناء صفحات جديدة (/p/:slug)."
            : "Control global brand identity, theme palette, feature switches, every public page header/banner, Declaration commitment areas, conferences, history timeline, social links, and custom /p/:slug landing pages."
        }
        actions={
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
          >
            <span>{isRtl ? "معاينة الموقع العام" : "Preview Live Site"}</span>
            <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        }
      />

      {!canManage && (
        <RestrictedNotice
          requiredRoles="Super Admin, Editorial Lead"
          message="Global site configuration & page customization requires manage_sections permission."
        />
      )}

      <Tabs
        items={tabs}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as SiteControlTab)}
        ariaLabel="Full site control sections"
      />

      {/* TAB 1: BRAND IDENTITY, THEME PALETTE & FEATURE SWITCHES */}
      {activeTab === "brand" && (
        <form onSubmit={handleSaveGlobalConfig} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Identity & Links */}
            <div className="lg:col-span-7 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-[#1C2124]/10 pb-3">
                <SlidersHorizontal className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  {isRtl ? "الهوية والروابط والتذييل" : "Site Identity, Header CTA & Footer"}
                </h2>
              </div>

              <MultilingualLocalizedInput
                label="Site Title"
                value={configDraft.siteTitle}
                onChange={(v) => setConfigDraft((p) => ({ ...p, siteTitle: v }))}
                disabled={!canManage}
              />
              <MultilingualLocalizedInput
                label="Brand Tagline"
                value={configDraft.tagline}
                onChange={(v) => setConfigDraft((p) => ({ ...p, tagline: v }))}
                disabled={!canManage}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <MultilingualLocalizedInput
                  label="Header Primary Button Label"
                  value={configDraft.headerCtaLabel}
                  onChange={(v) => setConfigDraft((p) => ({ ...p, headerCtaLabel: v }))}
                  disabled={!canManage}
                />
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Header Primary Button Route
                  </label>
                  <input
                    type="text"
                    disabled={!canManage}
                    value={configDraft.headerCtaTo}
                    onChange={(e) =>
                      setConfigDraft((p) => ({ ...p, headerCtaTo: e.target.value }))
                    }
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Secretariat Contact Email
                  </label>
                  <input
                    type="email"
                    disabled={!canManage}
                    value={configDraft.contactEmail}
                    onChange={(e) =>
                      setConfigDraft((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Podcast Portal URL
                  </label>
                  <input
                    type="url"
                    disabled={!canManage}
                    value={configDraft.podcastUrl}
                    onChange={(e) =>
                      setConfigDraft((p) => ({ ...p, podcastUrl: e.target.value }))
                    }
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Newsletter Campaign Archive URL
                </label>
                <input
                  type="url"
                  disabled={!canManage}
                  value={configDraft.newsletterArchiveUrl}
                  onChange={(e) =>
                    setConfigDraft((p) => ({ ...p, newsletterArchiveUrl: e.target.value }))
                  }
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                />
              </div>

              <MultilingualLocalizedInput
                label="Footer Hosted-By Disclosure"
                value={configDraft.footerHostedBy}
                onChange={(v) => setConfigDraft((p) => ({ ...p, footerHostedBy: v }))}
                multiline
                disabled={!canManage}
              />
              <MultilingualLocalizedInput
                label="Footer Copyright Line"
                value={configDraft.footerCopyright}
                onChange={(v) => setConfigDraft((p) => ({ ...p, footerCopyright: v }))}
                disabled={!canManage}
              />
            </div>

            {/* Right: Feature Switches + Theme Palette */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-3">
                  <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                    {isRtl ? "الألوان الحية للموقع" : "Live Brand Theme Tokens"}
                  </h2>
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={resetSiteTheme}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#1C2124]/15 bg-[#FAF8F4] px-2.5 py-1 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: "themeAccentGold", label: "Accent Gold" },
                    { key: "themeBrandSky", label: "Diplomatic Sky" },
                    { key: "themeSurfacePaper", label: "Paper Canvas" },
                    { key: "themeInk", label: "Editorial Ink" },
                  ].map((item) => {
                    const k = item.key as keyof SiteGlobalConfig;
                    const val = String(configDraft[k]);
                    return (
                      <label
                        key={item.key}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#1C2124]/12 bg-[#FAF8F4] p-2.5 cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#1C2124]">{item.label}</div>
                          <div className="text-[11px] font-mono text-[#4B5358]">{val}</div>
                        </div>
                        <input
                          type="color"
                          disabled={!canManage}
                          value={val}
                          onChange={(e) =>
                            setConfigDraft((p) => ({ ...p, [k]: e.target.value }))
                          }
                          className="h-8 w-10 cursor-pointer rounded border border-[#1C2124]/20 bg-white"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-3">
                <h2 className="font-editorial text-lg font-bold text-[#1C2124] border-b border-[#1C2124]/10 pb-2.5">
                  {isRtl ? "مفاتيح تفعيل/تعطيل وحدات الموقع" : "Global Feature Switches"}
                </h2>

                {[
                  { key: "chatbotEnabled", label: "Ask INEW AI Assistant Widget" },
                  { key: "newsletterBarEnabled", label: "Persistent Mailchimp Newsletter Bar" },
                  { key: "cookieBannerEnabled", label: "GDPR Cookie Consent Banner" },
                  { key: "mobileBottomNavEnabled", label: "Mobile Fixed Bottom Navigation Bar" },
                  { key: "globeAutoSpinDefault", label: "3D Globe Auto-Spin Default" },
                  { key: "maintenanceEnabled", label: "Global Alert / Maintenance Strip" },
                ].map((sw) => {
                  const k = sw.key as keyof SiteGlobalConfig;
                  const checked = Boolean(configDraft[k]);
                  return (
                    <label
                      key={sw.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#1C2124]/10 bg-[#FAF8F4] px-3 py-2.5 text-xs font-bold text-[#1C2124] cursor-pointer"
                    >
                      <span>{sw.label}</span>
                      <input
                        type="checkbox"
                        disabled={!canManage}
                        checked={checked}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, [k]: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#1C2124]"
                      />
                    </label>
                  );
                })}

                <div className="rounded-xl border border-[#1C2124]/10 bg-[#FAF8F4] p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1C2124]">
                    <span>3D Globe Spin Speed</span>
                    <span className="tabular-nums text-[#0369A1]">
                      {configDraft.globeSpinSpeed.toFixed(2)}°/frame
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.65}
                    step={0.05}
                    disabled={!canManage}
                    value={configDraft.globeSpinSpeed}
                    onChange={(e) =>
                      setConfigDraft((p) => ({
                        ...p,
                        globeSpinSpeed: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#1C2124]"
                  />
                </div>

                {configDraft.maintenanceEnabled && (
                  <MultilingualLocalizedInput
                    label="Global Top Alert Message"
                    value={configDraft.maintenanceMessage}
                    onChange={(v) =>
                      setConfigDraft((p) => ({ ...p, maintenanceMessage: v }))
                    }
                    disabled={!canManage}
                  />
                )}

                <button
                  type="submit"
                  disabled={!canManage}
                  className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1C2124] px-4 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-50"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{isRtl ? "حفظ الإعدادات الشاملة" : "Save Global Settings Live"}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: ALL PUBLIC PAGES CUSTOMIZER */}
      {activeTab === "pages" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4 space-y-2">
            {CONTROLLABLE_PUBLIC_ROUTES.map((item) => {
              const hasOverride = Boolean(cmsState.pageOverrides[item.route]);
              const active = selectedRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => setSelectedRoute(item.route)}
                  className={`w-full text-start rounded-2xl border p-3.5 transition-all ${
                    active
                      ? "border-[#1C2124] bg-[#1C2124] text-white shadow-soft"
                      : "border-[#1C2124]/12 bg-white hover:bg-[#FFF6DC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{item.label}</span>
                    {hasOverride && (
                      <span className="rounded-full bg-[#FFD357] px-2 py-0.5 text-[10px] font-bold text-[#1C2124]">
                        Customized
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      active ? "text-[#D1D5DB]" : "text-[#4B5358]"
                    }`}
                  >
                    {item.description}
                  </p>
                </button>
              );
            })}
          </aside>

          <form
            onSubmit={handleSavePageOverride}
            className="lg:col-span-8 rounded-2xl border border-[#1C2124]/12 bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
              <div>
                <div className="text-xs font-bold uppercase text-[#0369A1]">
                  Editing Route: <bdi dir="ltr">{routeMeta.route}</bdi>
                </div>
                <h2 className="font-editorial text-xl font-bold text-[#1C2124]">
                  {routeMeta.label}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!canManage || !cmsState.pageOverrides[selectedRoute]}
                  onClick={() => clearPageOverride(selectedRoute)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore Default</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(selectedRoute)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
                >
                  <span>Open Page</span>
                  <ExternalLink className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Custom Page Kicker (eyebrow label — leave empty for default)
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={pageDraft.kicker ?? ""}
                onChange={(e) => setPageDraft((p) => ({ ...p, kicker: e.target.value }))}
                placeholder="e.g. Special UN Review Briefing · December 2026"
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Custom Page H1 Heading (leave empty for default)
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={pageDraft.heading ?? ""}
                onChange={(e) => setPageDraft((p) => ({ ...p, heading: e.target.value }))}
                placeholder="Override main heading for this page..."
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Custom Lead Intro Paragraph (leave empty for default)
              </label>
              <textarea
                rows={3}
                disabled={!canManage}
                value={pageDraft.intro ?? ""}
                onChange={(e) => setPageDraft((p) => ({ ...p, intro: e.target.value }))}
                placeholder="Override opening lead copy displayed below heading..."
                className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Top Page Alert / Notice Banner (optional highlight box)
              </label>
              <input
                type="text"
                disabled={!canManage}
                value={pageDraft.noticeBanner ?? ""}
                onChange={(e) =>
                  setPageDraft((p) => ({ ...p, noticeBanner: e.target.value }))
                }
                placeholder="e.g. Updated Q2 2026 dataset verified by EWM researchers."
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!canManage}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Page Customization Live</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: DECLARATION COMMITMENT AREAS, CONFERENCES & HISTORY */}
      {activeTab === "declaration" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: "commitments" as const,
                label: `6 Commitment Areas (${cmsState.commitmentAreas.length})`,
                icon: Globe2,
              },
              {
                id: "conferences" as const,
                label: `International Conferences (${cmsState.conferences.length})`,
                icon: Calendar,
              },
              {
                id: "history" as const,
                label: `INEW History Timeline (${cmsState.historyMilestones.length})`,
                icon: History,
              },
            ].map((sub) => {
              const Icon = sub.icon;
              const active = declSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setDeclSub(sub.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#1C2124] bg-[#1C2124] text-[#FFD357]"
                      : "border-[#1C2124]/15 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {declSub === "commitments" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4 space-y-2">
                <button
                  type="button"
                  disabled={!canManage}
                  onClick={handleNewArea}
                  className="w-full rounded-xl bg-[#FFD357] px-3 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138]"
                >
                  + New Commitment Area
                </button>
                {cmsState.commitmentAreas.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-2xl border p-3 ${
                      areaDraft.id === a.id
                        ? "border-[#1C2124] bg-[#FFF6DC]"
                        : "border-[#1C2124]/12 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => loadAreaIntoForm(a)}
                        className="text-start flex-1"
                      >
                        <div className="text-[11px] font-extrabold text-[#0369A1]">
                          AREA {a.number}
                        </div>
                        <div className="font-bold text-sm text-[#1C2124]">{a.title}</div>
                      </button>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => deleteCommitmentArea(a.id)}
                          aria-label={`Delete ${a.title}`}
                          className="p-1 text-[#DC2626] hover:bg-[#FEE2E2] rounded-lg"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!canManage || !areaDraft.title.trim()) return;
                  upsertCommitmentArea(areaDraft);
                }}
                className="lg:col-span-8 rounded-2xl border border-[#1C2124]/12 bg-white p-5 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      Number
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!canManage}
                      value={areaDraft.number}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, number: e.target.value }))
                      }
                      className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      Commitment Title *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!canManage}
                      value={areaDraft.title}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Card Summary
                  </label>
                  <textarea
                    rows={2}
                    disabled={!canManage}
                    value={areaDraft.summary}
                    onChange={(e) =>
                      setAreaDraft((p) => ({ ...p, summary: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      01 · Declaration Text
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.declarationText}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, declarationText: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      02 · In Practice
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.inPractice}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, inPractice: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      03 · Good Implementation
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.goodImplementation}
                      onChange={(e) =>
                        setAreaDraft((p) => ({
                          ...p,
                          goodImplementation: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      04 · State Examples
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.stateExamples}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, stateExamples: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      05 · Monitor Survey Finding
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.monitorSurvey}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, monitorSurvey: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                      06 · INEW Key Ask
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canManage}
                      value={areaDraft.inewAsk}
                      onChange={(e) =>
                        setAreaDraft((p) => ({ ...p, inewAsk: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!canManage}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save Commitment Area Live</span>
                </button>
              </form>
            </div>
          )}

          {declSub === "conferences" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!canManage || !confTitle.trim()) return;
                  upsertConference({
                    id: editingConfId ?? `conf-${Date.now()}`,
                    title: confTitle.trim(),
                    dates: confDates.trim(),
                    location: confLocation.trim(),
                    organizers: confOrganizers.trim(),
                    summary: confSummary.trim(),
                    outcomes: confOutcomes
                      .split("\n")
                      .map((l) => l.trim())
                      .filter(Boolean),
                    sourceUrls: [],
                  });
                  resetConfForm();
                }}
                className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-2">
                  <h3 className="font-editorial text-lg font-bold text-[#1C2124]">
                    {editingConfId ? "Edit Conference" : "Add Conference"}
                  </h3>
                  {editingConfId && (
                    <button
                      type="button"
                      onClick={resetConfForm}
                      className="text-xs font-bold text-[#0369A1]"
                    >
                      New
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  disabled={!canManage}
                  value={confTitle}
                  onChange={(e) => setConfTitle(e.target.value)}
                  placeholder="Conference Title *"
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    disabled={!canManage}
                    value={confDates}
                    onChange={(e) => setConfDates(e.target.value)}
                    placeholder="Dates (e.g. Oct 2026)"
                    className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    disabled={!canManage}
                    value={confLocation}
                    onChange={(e) => setConfLocation(e.target.value)}
                    placeholder="Location (e.g. Geneva)"
                    className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  disabled={!canManage}
                  value={confOrganizers}
                  onChange={(e) => setConfOrganizers(e.target.value)}
                  placeholder="Organizers / Hosts"
                  className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs"
                />
                <textarea
                  rows={2}
                  disabled={!canManage}
                  value={confSummary}
                  onChange={(e) => setConfSummary(e.target.value)}
                  placeholder="Summary..."
                  className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                />
                <textarea
                  rows={3}
                  disabled={!canManage}
                  value={confOutcomes}
                  onChange={(e) => setConfOutcomes(e.target.value)}
                  placeholder="Key outcomes (one per line)..."
                  className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!canManage}
                  className="w-full min-h-[42px] rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357]"
                >
                  Save Conference Live
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {cmsState.conferences.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#1C2124]/12 bg-white p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#0369A1]">
                          {c.dates} · {c.location}
                        </div>
                        <h4 className="font-editorial text-lg font-bold text-[#1C2124]">
                          {c.title}
                        </h4>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => loadConfIntoForm(c)}
                          className="rounded-lg border border-[#1C2124]/15 px-2.5 py-1 text-xs font-bold"
                        >
                          Edit
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => deleteConference(c.id)}
                            className="rounded-lg border border-[#DC2626]/25 px-2.5 py-1 text-xs font-bold text-[#DC2626]"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#4B5358]">{c.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {declSub === "history" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!canManage || !histYear.trim() || !histTitle.trim()) return;
                  upsertHistoryMilestone(
                    {
                      year: histYear.trim(),
                      title: histTitle.trim(),
                      body: histBody.trim(),
                      role: histRole.trim() || "INEW Secretariat",
                    },
                    editingHistIdx ?? undefined
                  );
                  resetHistForm();
                }}
                className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-2">
                  <h3 className="font-editorial text-lg font-bold text-[#1C2124]">
                    {editingHistIdx !== null ? "Edit Milestone" : "Add History Milestone"}
                  </h3>
                  {editingHistIdx !== null && (
                    <button
                      type="button"
                      onClick={resetHistForm}
                      className="text-xs font-bold text-[#0369A1]"
                    >
                      New
                    </button>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    disabled={!canManage}
                    value={histYear}
                    onChange={(e) => setHistYear(e.target.value)}
                    placeholder="Year (e.g. 2026) *"
                    className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    disabled={!canManage}
                    value={histRole}
                    onChange={(e) => setHistRole(e.target.value)}
                    placeholder="Role / Coalition"
                    className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  disabled={!canManage}
                  value={histTitle}
                  onChange={(e) => setHistTitle(e.target.value)}
                  placeholder="Milestone Title *"
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={3}
                  disabled={!canManage}
                  value={histBody}
                  onChange={(e) => setHistBody(e.target.value)}
                  placeholder="Milestone description..."
                  className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!canManage}
                  className="w-full min-h-[42px] rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357]"
                >
                  Save Milestone Live
                </button>
              </form>

              <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
                {cmsState.historyMilestones.map((m, idx) => (
                  <div
                    key={`${m.year}-${idx}`}
                    className="rounded-2xl border border-[#1C2124]/12 bg-white p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-[#0369A1]">
                          {m.year}
                        </span>
                        <h4 className="font-bold text-sm text-[#1C2124]">{m.title}</h4>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => loadHistIntoForm(m, idx)}
                          className="rounded-lg border border-[#1C2124]/15 px-2 py-0.5 text-[11px] font-bold"
                        >
                          Edit
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => deleteHistoryMilestone(idx)}
                            className="rounded-lg border border-[#DC2626]/25 px-2 py-0.5 text-[11px] font-bold text-[#DC2626]"
                          >
                            Del
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-[#4B5358]">{m.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SOCIAL CHANNELS DIRECTORY */}
      {activeTab === "social" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!canManage || !socHandle.trim() || !socUrl.trim()) return;
              upsertSocialAccount({
                id: editingSocialId ?? `soc-acc-${Date.now()}`,
                org: socOrg,
                platform: socPlatform,
                handle: socHandle.trim(),
                displayName: socDisplayName.trim() || `${socOrg} ${socPlatform}`,
                url: socUrl.trim(),
                followers: socFollowers ? Number(socFollowers) : undefined,
                statusNote: socNote.trim() || "Official verified channel",
              });
              resetSocialForm();
            }}
            className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-2">
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                {editingSocialId ? "Edit Social Channel" : "Add Social Channel"}
              </h2>
              {editingSocialId && (
                <button
                  type="button"
                  onClick={resetSocialForm}
                  className="text-xs font-bold text-[#0369A1]"
                >
                  New
                </button>
              )}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">Org</label>
                <select
                  disabled={!canManage}
                  value={socOrg}
                  onChange={(e) => setSocOrg(e.target.value as "INEW" | "EWM")}
                  className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 bg-white px-3 text-sm"
                >
                  <option value="INEW">INEW</option>
                  <option value="EWM">EWM</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Platform
                </label>
                <select
                  disabled={!canManage}
                  value={socPlatform}
                  onChange={(e) =>
                    setSocPlatform(e.target.value as SocialAccount["platform"])
                  }
                  className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 bg-white px-3 text-sm"
                >
                  <option value="Bluesky">Bluesky</option>
                  <option value="X">X</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Website">Website</option>
                  <option value="Podcast">Podcast</option>
                  <option value="Mailchimp">Mailchimp</option>
                  <option value="Email">Email</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              required
              disabled={!canManage}
              value={socHandle}
              onChange={(e) => setSocHandle(e.target.value)}
              placeholder="Handle (e.g. @inew_network) *"
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              disabled={!canManage}
              value={socDisplayName}
              onChange={(e) => setSocDisplayName(e.target.value)}
              placeholder="Display Name"
              className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <input
              type="url"
              required
              disabled={!canManage}
              value={socUrl}
              onChange={(e) => setSocUrl(e.target.value)}
              placeholder="https://... *"
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="number"
                disabled={!canManage}
                value={socFollowers}
                onChange={(e) => setSocFollowers(e.target.value)}
                placeholder="Followers count"
                className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
              />
              <input
                type="text"
                disabled={!canManage}
                value={socNote}
                onChange={(e) => setSocNote(e.target.value)}
                placeholder="Status note"
                className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!canManage}
              className="w-full min-h-[42px] rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357]"
            >
              Save Social Channel Live
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            {cmsState.socialAccounts.map((acc) => (
              <div
                key={acc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2124]/12 bg-white p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#1C2124] px-2 py-0.5 text-[10px] font-bold text-[#FFD357]">
                      {acc.org} · {acc.platform}
                    </span>
                    <span className="font-bold text-sm text-[#1C2124]">
                      <bdi dir="ltr">{acc.handle}</bdi>
                    </span>
                  </div>
                  <div className="mt-1 truncate text-xs text-[#4B5358] max-w-md">
                    {acc.url}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadSocialIntoForm(acc)}
                    className="rounded-xl border border-[#1C2124]/15 px-3 py-1.5 text-xs font-bold"
                  >
                    Edit
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteSocialAccount(acc.id)}
                      className="rounded-xl border border-[#DC2626]/25 px-3 py-1.5 text-xs font-bold text-[#DC2626]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOM PAGES BUILDER (/p/:slug) */}
      {activeTab === "custom" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!canManage || !cpSlug.trim() || !cpTitle.trim()) return;
              upsertCustomPage({
                id: editingCustomId ?? `cp-${Date.now()}`,
                slug: cpSlug.trim(),
                kicker: cpKicker.trim(),
                title: cpTitle.trim(),
                subtitle: cpSubtitle.trim(),
                body: cpBody.trim(),
                ctaLabel: cpCtaLabel.trim() || undefined,
                ctaTo: cpCtaTo.trim() || undefined,
                status: cpStatus,
                updatedAt: new Date().toISOString().slice(0, 10),
              });
              resetCustomForm();
            }}
            className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  {editingCustomId ? "Edit Custom Page" : "Create Custom Page (/p/:slug)"}
                </h2>
              </div>
              {editingCustomId && (
                <button
                  type="button"
                  onClick={resetCustomForm}
                  className="text-xs font-bold text-[#0369A1]"
                >
                  New
                </button>
              )}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  disabled={!canManage}
                  value={cpSlug}
                  onChange={(e) => setCpSlug(e.target.value)}
                  placeholder="live-campaign-2026"
                  className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm font-mono"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Status
                </label>
                <select
                  disabled={!canManage}
                  value={cpStatus}
                  onChange={(e) => setCpStatus(e.target.value as WorkflowStatus)}
                  className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 bg-white px-3 text-sm"
                >
                  <option value="published">Published Live</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              disabled={!canManage}
              value={cpKicker}
              onChange={(e) => setCpKicker(e.target.value)}
              placeholder="Badge / Kicker"
              className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              required
              disabled={!canManage}
              value={cpTitle}
              onChange={(e) => setCpTitle(e.target.value)}
              placeholder="Page Headline *"
              className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <input
              type="text"
              disabled={!canManage}
              value={cpSubtitle}
              onChange={(e) => setCpSubtitle(e.target.value)}
              placeholder="Subtitle / Summary"
              className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
            />
            <textarea
              rows={5}
              required
              disabled={!canManage}
              value={cpBody}
              onChange={(e) => setCpBody(e.target.value)}
              placeholder="Full page body (separate paragraphs with blank lines, or use '- ' bullet lines)..."
              className="w-full rounded-xl border border-[#1C2124]/20 p-2.5 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                disabled={!canManage}
                value={cpCtaLabel}
                onChange={(e) => setCpCtaLabel(e.target.value)}
                placeholder="CTA Button Label"
                className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                disabled={!canManage}
                value={cpCtaTo}
                onChange={(e) => setCpCtaTo(e.target.value)}
                placeholder="CTA Target Route (/declaration)"
                className="w-full min-h-[38px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={!canManage}
              className="w-full min-h-[42px] rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357]"
            >
              Publish Custom Page Live
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {cmsState.customPages.map((cp) => (
              <div
                key={cp.id}
                className="rounded-2xl border border-[#1C2124]/12 bg-white p-4 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <WorkflowBadge status={cp.status} />
                      <code className="rounded bg-[#FAF8F4] px-2 py-0.5 text-xs font-bold text-[#0369A1]">
                        /p/{cp.slug}
                      </code>
                    </div>
                    <h3 className="mt-1 font-editorial text-lg font-bold text-[#1C2124]">
                      {cp.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cp.status === "published" && (
                      <button
                        type="button"
                        onClick={() => navigate(`/p/${cp.slug}`)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#FFD357] px-3 py-1.5 text-xs font-bold text-[#1C2124]"
                      >
                        <span>Open Live</span>
                        <ExternalLink className="h-3 w-3 rtl-flip" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => loadCustomIntoForm(cp)}
                      className="rounded-xl border border-[#1C2124]/15 px-3 py-1.5 text-xs font-bold"
                    >
                      Edit
                    </button>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => deleteCustomPage(cp.id)}
                        className="rounded-xl border border-[#DC2626]/25 px-3 py-1.5 text-xs font-bold text-[#DC2626]"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#4B5358] line-clamp-2">{cp.subtitle || cp.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
