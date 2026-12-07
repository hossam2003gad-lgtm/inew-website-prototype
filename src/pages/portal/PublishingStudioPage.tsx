import { useMemo, useState } from "react";
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Megaphone,
  Plus,
  Rocket,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { ConfirmDialog } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Select";
import type {
  CaseStudyItem,
  LatestItem,
  LatestKind,
  PublicationItem,
  PublicationTheme,
  PublicationType,
  SocialPlatform,
  SocialPost,
  WorkflowStatus,
} from "../../types/cms";
import type { LocaleCode } from "../../types/i18n";
import { todayIsoDate } from "../../utils/date";
import { PortalHero, WorkflowBadge } from "./portalShared";

type StudioEntityType = "latest" | "social" | "publication" | "case_study";

const LATEST_KINDS: LatestKind[] = [
  "News",
  "Press release",
  "Statement",
  "Event",
  "Publication",
  "Endorsement",
  "Data",
  "Research",
  "In the media",
];

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  "Bluesky",
  "X",
  "LinkedIn",
  "Facebook",
  "Website",
  "Mailchimp",
];

const PUB_THEMES: PublicationTheme[] = [
  "Political Declaration",
  "Explosive Weapons Use",
  "Health",
  "Children",
  "Infrastructure",
  "Victim assistance",
  "Data",
  "Explosive remnants of war",
];

const PUB_TYPES: PublicationType[] = [
  "Report",
  "Annual Report",
  "Briefing",
  "Briefing Paper",
  "Fragments article",
  "Statement",
  "Submission",
  "Working Paper",
  "Survey",
];

const WORKFLOW_STAGES: WorkflowStatus[] = [
  "draft",
  "in_review",
  "scheduled",
  "published",
  "archived",
];

export default function PublishingStudioPage() {
  const { user, can } = useAuth();
  const {
    cmsState,
    upsertLatestItem,
    transitionLatestStatus,
    deleteLatestItem,
    upsertSocialPost,
    transitionSocialStatus,
    deleteSocialPost,
    upsertPublication,
    transitionPublicationStatus,
    deletePublication,
    upsertCaseStudy,
    transitionCaseStudyStatus,
    deleteCaseStudy,
  } = useCms();
  const { localesMeta, pack } = useI18n();
  const { navigate } = useRouter();

  const canPublish = can("publish_content");
  const canSubmit = can("submit_for_review");

  // Filters
  const [entityFilter, setEntityFilter] = useState<"all" | StudioEntityType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | WorkflowStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Active editing state
  const [activeType, setActiveType] = useState<StudioEntityType>("latest");
  const [selectedId, setSelectedId] = useState<string | null>(
    cmsState.latestItems[0]?.id ?? null
  );
  const [editLocale, setEditLocale] = useState<LocaleCode>("en");

  // Shared workflow controls
  const [statusDraft, setStatusDraft] = useState<WorkflowStatus>(
    cmsState.latestItems[0]?.status ?? "draft"
  );
  const [scheduledAtDraft, setScheduledAtDraft] = useState<string>("2026-12-15T10:00");
  const [reviewerNoteDraft, setReviewerNoteDraft] = useState<string>("");

  // Latest form fields
  const [latestKind, setLatestKind] = useState<LatestKind>(
    cmsState.latestItems[0]?.kind ?? "News"
  );
  const [latestSource, setLatestSource] = useState<"INEW" | "EWM" | "Member">(
    cmsState.latestItems[0]?.source ?? "INEW"
  );
  const [latestTitle, setLatestTitle] = useState<string>(
    cmsState.latestItems[0]?.title ?? ""
  );
  const [latestSummary, setLatestSummary] = useState<string>(
    cmsState.latestItems[0]?.summary ?? ""
  );
  const [latestLocTitle, setLatestLocTitle] = useState<Partial<Record<LocaleCode, string>>>(
    cmsState.latestItems[0]?.localizedTitle ?? {}
  );
  const [latestLocSummary, setLatestLocSummary] = useState<Partial<Record<LocaleCode, string>>>(
    cmsState.latestItems[0]?.localizedSummary ?? {}
  );
  const [latestDate, setLatestDate] = useState<string>(
    cmsState.latestItems[0]?.isoDate ?? todayIsoDate()
  );
  const [latestUrl, setLatestUrl] = useState<string>(
    cmsState.latestItems[0]?.url ?? "/latest"
  );
  const [latestFeatured, setLatestFeatured] = useState<boolean>(
    Boolean(cmsState.latestItems[0]?.featured)
  );

  // Social form fields
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatform>("Bluesky");
  const [socialOrg, setSocialOrg] = useState<"INEW" | "Explosive Weapons Monitor">("INEW");
  const [socialHandle, setSocialHandle] = useState<string>("@explosiveweapon.bsky.social");
  const [socialText, setSocialText] = useState<string>("");
  const [socialLocText, setSocialLocText] = useState<Partial<Record<LocaleCode, string>>>({});
  const [socialUrl, setSocialUrl] = useState<string>(
    "https://bsky.app/profile/explosiveweapon.bsky.social"
  );
  const [socialDate, setSocialDate] = useState<string>(todayIsoDate());
  const [socialRepost, setSocialRepost] = useState<boolean>(false);
  const [socialOrigAuthor, setSocialOrigAuthor] = useState<string>("INEW");
  const [socialFeatured, setSocialFeatured] = useState<boolean>(true);

  // Publication form fields
  const [pubTitle, setPubTitle] = useState<string>("");
  const [pubTheme, setPubTheme] = useState<PublicationTheme>("Political Declaration");
  const [pubType, setPubType] = useState<PublicationType>("Report");
  const [pubCountry, setPubCountry] = useState<string>("Global");
  const [pubYear, setPubYear] = useState<number>(2026);
  const [pubSource, setPubSource] = useState<"INEW" | "Explosive Weapons Monitor" | "Member">("INEW");
  const [pubSummary, setPubSummary] = useState<string>("");
  const [pubFindingsText, setPubFindingsText] = useState<string>("");
  const [pubUrl, setPubUrl] = useState<string>("https://www.inew.org");

  // Case study form fields
  const [csKind, setCsKind] = useState<CaseStudyItem["kind"]>("Case Study");
  const [csTitle, setCsTitle] = useState<string>("");
  const [csCountry, setCsCountry] = useState<string>("Global");
  const [csDate, setCsDate] = useState<string>(todayIsoDate());
  const [csSummary, setCsSummary] = useState<string>("");
  const [csFullStory, setCsFullStory] = useState<string>("");
  const [csImpactText, setCsImpactText] = useState<string>("Healthcare, Water & sanitation");
  const [csSourceOrg, setCsSourceOrg] = useState<string>(user?.organization ?? "INEW");
  const [csSourceUrl, setCsSourceUrl] = useState<string>("https://www.inew.org");

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Unified filtered catalog
  const unifiedList = useMemo(() => {
    const rows = [
      ...cmsState.latestItems.map((item) => ({
        entityType: "latest" as const,
        id: item.id,
        title: item.title,
        meta: `${item.kind} · ${item.source} · ${item.isoDate}`,
        status: item.status,
        raw: item,
      })),
      ...cmsState.socialPosts.map((post) => ({
        entityType: "social" as const,
        id: post.id,
        title: `${post.platform}: ${post.text.slice(0, 72)}${post.text.length > 72 ? "..." : ""}`,
        meta: `${post.handle} · ${post.isoDate}`,
        status: post.status,
        raw: post,
      })),
      ...cmsState.publications.map((pub) => ({
        entityType: "publication" as const,
        id: pub.id,
        title: pub.title,
        meta: `${pub.type} · ${pub.theme} · ${pub.country} (${pub.year})`,
        status: pub.status,
        raw: pub,
      })),
      ...cmsState.caseStudies.map((cs) => ({
        entityType: "case_study" as const,
        id: cs.id,
        title: cs.title,
        meta: `${cs.kind} · ${cs.country} · ${cs.date}`,
        status: cs.status,
        raw: cs,
      })),
    ];

    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (entityFilter !== "all" && r.entityType !== entityFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.meta.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [
    cmsState.latestItems,
    cmsState.socialPosts,
    cmsState.publications,
    cmsState.caseStudies,
    entityFilter,
    statusFilter,
    searchQuery,
  ]);

  const startNewItem = (type: StudioEntityType) => {
    setActiveType(type);
    setSelectedId(null);
    setStatusDraft("draft");
    setReviewerNoteDraft("");
    setEditLocale("en");
    if (type === "latest") {
      setLatestKind("News");
      setLatestSource("INEW");
      setLatestTitle("");
      setLatestSummary("");
      setLatestLocTitle({});
      setLatestLocSummary({});
      setLatestDate(todayIsoDate());
      setLatestUrl("/latest");
      setLatestFeatured(false);
    } else if (type === "social") {
      setSocialPlatform("Bluesky");
      setSocialOrg("INEW");
      setSocialHandle("@explosiveweapon.bsky.social");
      setSocialText("");
      setSocialLocText({});
      setSocialUrl("https://bsky.app/profile/explosiveweapon.bsky.social");
      setSocialDate(todayIsoDate());
      setSocialRepost(false);
      setSocialOrigAuthor("INEW");
      setSocialFeatured(true);
    } else if (type === "publication") {
      setPubTitle("");
      setPubTheme("Political Declaration");
      setPubType("Report");
      setPubCountry("Global");
      setPubYear(2026);
      setPubSource("INEW");
      setPubSummary("");
      setPubFindingsText("");
      setPubUrl("https://www.inew.org");
    } else {
      setCsKind("Case Study");
      setCsTitle("");
      setCsCountry("Global");
      setCsDate(todayIsoDate());
      setCsSummary("");
      setCsFullStory("");
      setCsImpactText("Healthcare, Water & sanitation");
      setCsSourceOrg(user?.organization ?? "INEW");
      setCsSourceUrl("https://www.inew.org");
    }
  };

  const selectItem = (row: (typeof unifiedList)[number]) => {
    setActiveType(row.entityType);
    setSelectedId(row.id);
    setStatusDraft(row.status);
    setEditLocale("en");
    if (row.entityType === "latest") {
      const item = row.raw as LatestItem;
      setLatestKind(item.kind);
      setLatestSource(item.source);
      setLatestTitle(item.title);
      setLatestSummary(item.summary);
      setLatestLocTitle(item.localizedTitle ?? {});
      setLatestLocSummary(item.localizedSummary ?? {});
      setLatestDate(item.isoDate);
      setLatestUrl(item.url);
      setLatestFeatured(Boolean(item.featured));
      setScheduledAtDraft(item.scheduledAt ?? "2026-12-15T10:00");
      setReviewerNoteDraft(item.reviewerNote ?? "");
    } else if (row.entityType === "social") {
      const post = row.raw as SocialPost;
      setSocialPlatform(post.platform);
      setSocialOrg(post.organization);
      setSocialHandle(post.handle);
      setSocialText(post.text);
      setSocialLocText(post.translatedText ?? {});
      setSocialUrl(post.sourceUrl);
      setSocialDate(post.isoDate);
      setSocialRepost(post.isRepost);
      setSocialOrigAuthor(post.originalAuthor);
      setSocialFeatured(Boolean(post.featured));
      setScheduledAtDraft(post.scheduledAt ?? "2026-12-15T10:00");
      setReviewerNoteDraft(post.reviewerNote ?? "");
    } else if (row.entityType === "publication") {
      const pub = row.raw as PublicationItem;
      setPubTitle(pub.title);
      setPubTheme(pub.theme);
      setPubType(pub.type);
      setPubCountry(pub.country);
      setPubYear(pub.year);
      setPubSource(pub.source);
      setPubSummary(pub.summary);
      setPubFindingsText((pub.keyFindings ?? []).join("\n"));
      setPubUrl(pub.url);
      setScheduledAtDraft(pub.scheduledAt ?? "2026-12-15T10:00");
      setReviewerNoteDraft(pub.reviewerNote ?? "");
    } else {
      const cs = row.raw as CaseStudyItem;
      setCsKind(cs.kind);
      setCsTitle(cs.title);
      setCsCountry(cs.country);
      setCsDate(cs.date);
      setCsSummary(cs.summary);
      setCsFullStory(cs.fullStory);
      setCsImpactText(cs.impactAreas.join(", "));
      setCsSourceOrg(cs.sourceOrg);
      setCsSourceUrl(cs.sourceUrl ?? "https://www.inew.org");
      setScheduledAtDraft(cs.scheduledAt ?? "2026-12-15T10:00");
      setReviewerNoteDraft(cs.reviewerNote ?? "");
    }
  };

  const saveCurrent = (targetStatus?: WorkflowStatus) => {
    if (!canSubmit) return;
    const effectiveStatus = targetStatus ?? statusDraft;
    const id = selectedId ?? `${activeType}-${Date.now()}`;

    if (activeType === "latest") {
      if (!latestTitle.trim()) return;
      const ok = upsertLatestItem({
        id,
        date: latestDate,
        isoDate: latestDate,
        kind: latestKind,
        title: latestTitle.trim(),
        summary: latestSummary.trim() || latestTitle.trim(),
        source: latestSource,
        url: latestUrl.trim() || "/latest",
        status: effectiveStatus,
        scheduledAt: effectiveStatus === "scheduled" ? scheduledAtDraft : undefined,
        reviewerNote: reviewerNoteDraft.trim() || undefined,
        authorName: user?.name,
        authorRole: user?.role,
        localizedTitle: latestLocTitle,
        localizedSummary: latestLocSummary,
        featured: latestFeatured,
      });
      if (ok) {
        setSelectedId(id);
        setStatusDraft(canPublish ? effectiveStatus : effectiveStatus === "draft" ? "draft" : "in_review");
      }
    } else if (activeType === "social") {
      if (!socialText.trim()) return;
      const ok = upsertSocialPost({
        id,
        organization: socialOrg,
        handle: socialHandle.trim() || "@explosiveweapon.bsky.social",
        platform: socialPlatform,
        isRepost: socialRepost,
        originalAuthor: socialOrigAuthor.trim() || socialOrg,
        date: socialDate,
        isoDate: socialDate,
        text: socialText.trim(),
        translatedText: socialLocText,
        sourceUrl: socialUrl.trim() || "https://bsky.app/profile/explosiveweapon.bsky.social",
        status: effectiveStatus,
        scheduledAt: effectiveStatus === "scheduled" ? scheduledAtDraft : undefined,
        reviewerNote: reviewerNoteDraft.trim() || undefined,
        featured: socialFeatured,
      });
      if (ok) {
        setSelectedId(id);
        setStatusDraft(canPublish ? effectiveStatus : effectiveStatus === "draft" ? "draft" : "in_review");
      }
    } else if (activeType === "publication") {
      if (!pubTitle.trim()) return;
      const findings = pubFindingsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const ok = upsertPublication({
        id,
        title: pubTitle.trim(),
        theme: pubTheme,
        type: pubType,
        country: pubCountry.trim() || "Global",
        year: Number(pubYear) || 2026,
        source: pubSource,
        authorOrg: user?.organization,
        summary: pubSummary.trim() || pubTitle.trim(),
        keyFindings: findings.length > 0 ? findings : undefined,
        url: pubUrl.trim() || "https://www.inew.org",
        status: effectiveStatus,
        scheduledAt: effectiveStatus === "scheduled" ? scheduledAtDraft : undefined,
        reviewerNote: reviewerNoteDraft.trim() || undefined,
      });
      if (ok) {
        setSelectedId(id);
        setStatusDraft(canPublish ? effectiveStatus : effectiveStatus === "draft" ? "draft" : "in_review");
      }
    } else {
      if (!csTitle.trim()) return;
      const impacts = csImpactText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const ok = upsertCaseStudy({
        id,
        title: csTitle.trim(),
        kind: csKind,
        country: csCountry.trim() || "Global",
        date: csDate,
        summary: csSummary.trim() || csTitle.trim(),
        fullStory: csFullStory.trim() || csSummary.trim() || csTitle.trim(),
        impactAreas: impacts.length > 0 ? impacts : ["Civilian infrastructure"],
        sourceOrg: csSourceOrg.trim() || "INEW",
        sourceUrl: csSourceUrl.trim() || undefined,
        status: effectiveStatus,
        scheduledAt: effectiveStatus === "scheduled" ? scheduledAtDraft : undefined,
        reviewerNote: reviewerNoteDraft.trim() || undefined,
      });
      if (ok) {
        setSelectedId(id);
        setStatusDraft(canPublish ? effectiveStatus : effectiveStatus === "draft" ? "draft" : "in_review");
      }
    }
  };

  const handleStageClick = (stage: WorkflowStatus) => {
    const needsPublish = stage === "published" || stage === "scheduled" || stage === "archived";
    if (needsPublish && !canPublish) return;
    if (!selectedId) {
      saveCurrent(stage);
      return;
    }
    setStatusDraft(stage);
    const opts = {
      scheduledAt: stage === "scheduled" ? scheduledAtDraft : undefined,
      reviewerNote: reviewerNoteDraft.trim() || undefined,
    };
    if (activeType === "latest") transitionLatestStatus(selectedId, stage, opts);
    else if (activeType === "social") transitionSocialStatus(selectedId, stage, opts);
    else if (activeType === "publication") transitionPublicationStatus(selectedId, stage, opts);
    else transitionCaseStudyStatus(selectedId, stage, opts);
  };

  const handleDeleteCurrent = () => {
    if (!selectedId || !canPublish) return;
    if (activeType === "latest") deleteLatestItem(selectedId);
    else if (activeType === "social") deleteSocialPost(selectedId);
    else if (activeType === "publication") deletePublication(selectedId);
    else deleteCaseStudy(selectedId);
    startNewItem(activeType);
  };

  const previewTitle =
    activeType === "latest"
      ? (editLocale !== "en" && latestLocTitle[editLocale]) || latestTitle || "Untitled news / update"
      : activeType === "social"
      ? `${socialPlatform} · ${socialHandle}`
      : activeType === "publication"
      ? pubTitle || "Untitled publication"
      : csTitle || "Untitled case study / survivor story";

  const previewBody =
    activeType === "latest"
      ? (editLocale !== "en" && latestLocSummary[editLocale]) || latestSummary || "Summary preview appears here..."
      : activeType === "social"
      ? (editLocale !== "en" && socialLocText[editLocale]) || socialText || "Social post caption preview..."
      : activeType === "publication"
      ? pubSummary || "Publication abstract and findings preview..."
      : csSummary || "Non-graphic, ethical survivor story or case study summary...";

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Editorial & Social CMS"
        title={pack.portal.navStudio}
        subtitle={
          canPublish
            ? "Create, review, schedule, and publish News, Press Releases, Social Posts, Publications, Events, and Survivor Stories with live preview."
            : "Member Contributor mode: create and edit drafts, then submit them to the In Review queue for Editorial Lead approval."
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate("/latest")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-3.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
            >
              <span>View /latest Live</span>
              <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/publications")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <span>View /publications</span>
              <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </>
        }
      />

      {/* Quick Create Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
            Create New:
          </span>
          <button
            type="button"
            onClick={() => startNewItem("latest")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              !selectedId && activeType === "latest"
                ? "bg-[#1C2124] text-[#FFD357]"
                : "border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
            }`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>News / Event / Statement</span>
          </button>
          <button
            type="button"
            onClick={() => startNewItem("social")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              !selectedId && activeType === "social"
                ? "bg-[#1C2124] text-[#FFD357]"
                : "border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
            }`}
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Social Post</span>
          </button>
          <button
            type="button"
            onClick={() => startNewItem("publication")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              !selectedId && activeType === "publication"
                ? "bg-[#1C2124] text-[#FFD357]"
                : "border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Publication / Briefing</span>
          </button>
          <button
            type="button"
            onClick={() => startNewItem("case_study")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              !selectedId && activeType === "case_study"
                ? "bg-[#1C2124] text-[#FFD357]"
                : "border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
            }`}
          >
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Case Study / Survivor Story</span>
          </button>
        </div>

        <div className="text-xs font-semibold text-[#4B5358]">
          {canPublish ? (
            <span className="text-[#15803D]">Direct Publish &amp; Review enabled</span>
          ) : (
            <span className="text-[#0369A1]">Draft &amp; Submit for Review only (Member RBAC)</span>
          )}
        </div>
      </div>

      {/* Master-Detail Split Studio */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Filterable Content Queue */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Select
              ariaLabel="Filter by content type"
              value={entityFilter}
              onChange={(v) => setEntityFilter(v as typeof entityFilter)}
              options={[
                { value: "all", label: "All Content Types" },
                { value: "latest", label: "News / Events / Statements" },
                { value: "social", label: "Social Media Posts" },
                { value: "publication", label: "Publications" },
                { value: "case_study", label: "Case Studies & Stories" },
              ]}
            />
            <Select
              ariaLabel="Filter by workflow status"
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as typeof statusFilter)}
              options={[
                { value: "all", label: "All Statuses" },
                { value: "draft", label: pack.portal.statusDraft },
                { value: "in_review", label: pack.portal.statusInReview },
                { value: "scheduled", label: pack.portal.statusScheduled },
                { value: "published", label: pack.portal.statusPublished },
                { value: "archived", label: pack.portal.statusArchived },
              ]}
            />
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search content titles, handles, countries..."
            aria-label="Search publishing studio items"
            className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3.5 py-2 text-sm"
          />

          <div className="max-h-[620px] space-y-2 overflow-y-auto pe-1">
            {unifiedList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1C2124]/15 bg-[#FAF8F4] p-6 text-center text-xs text-[#4B5358]">
                No items match the current filters.
              </div>
            ) : (
              unifiedList.map((row) => {
                const active = selectedId === row.id && activeType === row.entityType;
                return (
                  <button
                    key={`${row.entityType}-${row.id}`}
                    type="button"
                    onClick={() => selectItem(row)}
                    className={`w-full rounded-2xl border p-3 text-start transition-colors ${
                      active
                        ? "border-[#1C2124] bg-[#FFF6DC]"
                        : "border-[#1C2124]/10 bg-[#FAF8F4] hover:border-[#1C2124]/30"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#0369A1] border border-[#1C2124]/10">
                        {row.entityType}
                      </span>
                      <WorkflowBadge status={row.status} />
                    </div>
                    <div className="mt-1.5 font-bold text-sm text-[#1C2124] line-clamp-2">
                      {row.title}
                    </div>
                    <div className="mt-1 text-[11px] text-[#4B5358] truncate">{row.meta}</div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: 4-Stage Pipeline + Editor + Live Preview Card */}
        <section className="lg:col-span-7 space-y-5">
          {/* 4-Stage Status Pipeline Pill Bar */}
          <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                4-Stage Editorial Pipeline
              </span>
              <WorkflowBadge status={statusDraft} />
            </div>

            <div className="flex flex-wrap gap-2">
              {WORKFLOW_STAGES.map((stage) => {
                const restricted =
                  !canPublish &&
                  (stage === "published" || stage === "scheduled" || stage === "archived");
                const active = statusDraft === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    disabled={restricted}
                    onClick={() => handleStageClick(stage)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-[#1C2124] text-[#FFD357]"
                        : restricted
                        ? "bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed"
                        : "border border-[#1C2124]/15 bg-[#FAF8F4] text-[#1C2124] hover:bg-[#FFF6DC]"
                    }`}
                  >
                    {stage === "published" && <Rocket className="h-3.5 w-3.5" aria-hidden="true" />}
                    {stage === "scheduled" && <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />}
                    {stage === "in_review" && <Send className="h-3.5 w-3.5" aria-hidden="true" />}
                    {stage === "archived" && <Archive className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>
                      {stage === "draft"
                        ? pack.portal.statusDraft
                        : stage === "in_review"
                        ? pack.portal.statusInReview
                        : stage === "scheduled"
                        ? pack.portal.statusScheduled
                        : stage === "published"
                        ? pack.portal.statusPublished
                        : pack.portal.statusArchived}
                    </span>
                  </button>
                );
              })}
            </div>

            {statusDraft === "scheduled" && canPublish && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="text-xs font-bold text-[#4B5358]">
                  Scheduled Publish Time:
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAtDraft}
                  onChange={(e) => setScheduledAtDraft(e.target.value)}
                  className="rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-xs"
                />
              </div>
            )}
          </div>

          {/* Editor Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCurrent();
            }}
            className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                {selectedId ? "Edit Content Item" : "Compose New Item"} ({activeType})
              </h2>

              {/* Multilingual tabs */}
              {(activeType === "latest" || activeType === "social") && (
                <div className="flex flex-wrap gap-1" role="group" aria-label="Content translation language">
                  {localesMeta.map((m) => (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => setEditLocale(m.code)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                        editLocale === m.code
                          ? "bg-[#1C2124] text-[#FFD357]"
                          : "bg-[#FAF8F4] text-[#4B5358] border border-[#1C2124]/12"
                      }`}
                    >
                      {m.shortLabel}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeType === "latest" && (
              <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Select
                    label="Category"
                    value={latestKind}
                    onChange={(v) => setLatestKind(v as LatestKind)}
                    options={LATEST_KINDS.map((k) => ({ value: k, label: k }))}
                  />
                  <Select
                    label="Source"
                    value={latestSource}
                    onChange={(v) => setLatestSource(v as "INEW" | "EWM" | "Member")}
                    options={[
                      { value: "INEW", label: "INEW" },
                      { value: "EWM", label: "Explosive Weapons Monitor" },
                      { value: "Member", label: "Member Organisation" },
                    ]}
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Date
                    </label>
                    <input
                      type="date"
                      value={latestDate}
                      onChange={(e) => setLatestDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Headline ({editLocale.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    required={editLocale === "en"}
                    dir={editLocale === "ar" ? "rtl" : "ltr"}
                    value={
                      editLocale === "en"
                        ? latestTitle
                        : latestLocTitle[editLocale] ?? ""
                    }
                    onChange={(e) => {
                      if (editLocale === "en") setLatestTitle(e.target.value);
                      else
                        setLatestLocTitle({
                          ...latestLocTitle,
                          [editLocale]: e.target.value,
                        });
                    }}
                    placeholder="e.g. INEW Statement on Protection of Hospitals..."
                    className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Summary ({editLocale.toUpperCase()})
                  </label>
                  <textarea
                    rows={3}
                    dir={editLocale === "ar" ? "rtl" : "ltr"}
                    value={
                      editLocale === "en"
                        ? latestSummary
                        : latestLocSummary[editLocale] ?? ""
                    }
                    onChange={(e) => {
                      if (editLocale === "en") setLatestSummary(e.target.value);
                      else
                        setLatestLocSummary({
                          ...latestLocSummary,
                          [editLocale]: e.target.value,
                        });
                    }}
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Link / Route
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={latestUrl}
                      onChange={(e) => setLatestUrl(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={latestFeatured}
                        onChange={(e) => setLatestFeatured(e.target.checked)}
                        className="h-4 w-4 accent-[#1C2124]"
                      />
                      <span>Feature on Homepage Latest strip</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeType === "social" && (
              <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Select
                    label="Platform"
                    value={socialPlatform}
                    onChange={(v) => setSocialPlatform(v as SocialPlatform)}
                    options={SOCIAL_PLATFORMS.map((p) => ({ value: p, label: p }))}
                  />
                  <Select
                    label="Account Org"
                    value={socialOrg}
                    onChange={(v) =>
                      setSocialOrg(v as "INEW" | "Explosive Weapons Monitor")
                    }
                    options={[
                      { value: "INEW", label: "INEW" },
                      { value: "Explosive Weapons Monitor", label: "Explosive Weapons Monitor" },
                    ]}
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Date
                    </label>
                    <input
                      type="date"
                      value={socialDate}
                      onChange={(e) => setSocialDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Account Handle
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={socialHandle}
                      onChange={(e) => setSocialHandle(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Post Source URL
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      value={socialUrl}
                      onChange={(e) => setSocialUrl(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Post Caption ({editLocale.toUpperCase()})
                  </label>
                  <textarea
                    rows={3}
                    required={editLocale === "en"}
                    dir={editLocale === "ar" ? "rtl" : "ltr"}
                    value={
                      editLocale === "en"
                        ? socialText
                        : socialLocText[editLocale] ?? ""
                    }
                    onChange={(e) => {
                      if (editLocale === "en") setSocialText(e.target.value);
                      else
                        setSocialLocText({
                          ...socialLocText,
                          [editLocale]: e.target.value,
                        });
                    }}
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={socialRepost}
                      onChange={(e) => setSocialRepost(e.target.checked)}
                      className="h-4 w-4 accent-[#0369A1]"
                    />
                    <span>Cross-post / Repost badge</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={socialFeatured}
                      onChange={(e) => setSocialFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#1C2124]"
                    />
                    <span>Pin to Social Highlights</span>
                  </label>
                </div>
              </div>
            )}

            {activeType === "publication" && (
              <div className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Publication Title
                  </label>
                  <input
                    type="text"
                    required
                    value={pubTitle}
                    onChange={(e) => setPubTitle(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select
                    label="Theme"
                    value={pubTheme}
                    onChange={(v) => setPubTheme(v as PublicationTheme)}
                    options={PUB_THEMES.map((t) => ({ value: t, label: t }))}
                  />
                  <Select
                    label="Type"
                    value={pubType}
                    onChange={(v) => setPubType(v as PublicationType)}
                    options={PUB_TYPES.map((t) => ({ value: t, label: t }))}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Country / Focus
                    </label>
                    <input
                      type="text"
                      value={pubCountry}
                      onChange={(e) => setPubCountry(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Year
                    </label>
                    <input
                      type="number"
                      value={pubYear}
                      onChange={(e) => setPubYear(Number(e.target.value))}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <Select
                    label="Publisher"
                    value={pubSource}
                    onChange={(v) =>
                      setPubSource(v as "INEW" | "Explosive Weapons Monitor" | "Member")
                    }
                    options={[
                      { value: "INEW", label: "INEW" },
                      { value: "Explosive Weapons Monitor", label: "Monitor" },
                      { value: "Member", label: "Member" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Executive Summary
                  </label>
                  <textarea
                    rows={2}
                    value={pubSummary}
                    onChange={(e) => setPubSummary(e.target.value)}
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Key Findings (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={pubFindingsText}
                    onChange={(e) => setPubFindingsText(e.target.value)}
                    placeholder="Finding 1...&#10;Finding 2..."
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Canonical URL
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={pubUrl}
                    onChange={(e) => setPubUrl(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
            )}

            {activeType === "case_study" && (
              <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Select
                    label="Format"
                    value={csKind}
                    onChange={(v) => setCsKind(v as CaseStudyItem["kind"])}
                    options={[
                      { value: "Case Study", label: "Case Study" },
                      { value: "Survivor Story", label: "Survivor Story" },
                      { value: "Field Dispatch", label: "Field Dispatch" },
                      { value: "Staff Story", label: "Staff Story" },
                    ]}
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Country
                    </label>
                    <input
                      type="text"
                      value={csCountry}
                      onChange={(e) => setCsCountry(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Date
                    </label>
                    <input
                      type="date"
                      value={csDate}
                      onChange={(e) => setCsDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Title (non-graphic, survivor-centered)
                  </label>
                  <input
                    type="text"
                    required
                    value={csTitle}
                    onChange={(e) => setCsTitle(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Summary
                  </label>
                  <textarea
                    rows={2}
                    value={csSummary}
                    onChange={(e) => setCsSummary(e.target.value)}
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    Full Narrative
                  </label>
                  <textarea
                    rows={3}
                    value={csFullStory}
                    onChange={(e) => setCsFullStory(e.target.value)}
                    className="w-full rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Impact Areas (comma separated)
                    </label>
                    <input
                      type="text"
                      value={csImpactText}
                      onChange={(e) => setCsImpactText(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                      Source Organisation
                    </label>
                    <input
                      type="text"
                      value={csSourceOrg}
                      onChange={(e) => setCsSourceOrg(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Reviewer Note */}
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                Editorial / Reviewer Notes
              </label>
              <input
                type="text"
                value={reviewerNoteDraft}
                onChange={(e) => setReviewerNoteDraft(e.target.value)}
                placeholder="Optional editorial handoff or verification note..."
                className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3.5 py-2 text-xs"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2124]/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Save Changes</span>
                </button>

                <button
                  type="button"
                  onClick={() => saveCurrent("in_review")}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-bold text-white hover:bg-[#0284C7]"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit to Review</span>
                </button>

                {canPublish && (
                  <button
                    type="button"
                    onClick={() => saveCurrent("published")}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
                  >
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                    <span>Publish Live</span>
                  </button>
                )}
              </div>

              {selectedId && canPublish && (
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#B91C1C]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </form>

          {/* Live Preview Card */}
          <div className="rounded-2xl border border-[#1C2124]/12 bg-[#FAF8F4] p-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                Live Public Card Preview ({editLocale.toUpperCase()})
              </span>
              <WorkflowBadge status={statusDraft} />
            </div>
            <div className="rounded-2xl border border-[#1C2124]/15 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0369A1]">
                <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 text-[#1C2124]">
                  {activeType === "latest"
                    ? latestKind
                    : activeType === "social"
                    ? socialPlatform
                    : activeType === "publication"
                    ? pubType
                    : csKind}
                </span>
                {activeType === "social" && socialRepost && (
                  <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[11px] text-[#0369A1]">
                    Repost · {socialOrigAuthor}
                  </span>
                )}
              </div>
              <h3
                dir={editLocale === "ar" ? "rtl" : "ltr"}
                className="mt-2 font-editorial text-lg font-bold text-[#1C2124]"
              >
                {previewTitle}
              </h3>
              <p
                dir={editLocale === "ar" ? "rtl" : "ltr"}
                className="mt-1 text-sm text-[#4B5358] leading-relaxed"
              >
                {previewBody}
              </p>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteCurrent}
        danger
        title="Delete Content Item"
        description="Are you sure you want to remove this content item permanently from the CMS?"
        confirmLabel="Delete"
      />
    </div>
  );
}
