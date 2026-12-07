import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { HISTORY_TIMELINE, INITIAL_COUNTRIES } from "../data/countries";
import {
  COMMITMENT_AREAS,
  CONFERENCES,
  INITIAL_CASE_STUDIES,
  INITIAL_GLOSSARY,
  INITIAL_SIGNATORIES,
} from "../data/declaration";
import {
  INITIAL_LATEST,
  INITIAL_MONITOR_FIGURES,
  INITIAL_SOCIAL_POSTS,
  SOCIAL_ACCOUNTS,
} from "../data/latestAndSocial";
import { INITIAL_MEMBERS } from "../data/members";
import {
  DEFAULT_ANNOUNCEMENT_BANNER,
  DEFAULT_HERO_CONFIG,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_SITE_SECTIONS,
  DEFAULT_TOP_BAR_LINKS,
} from "../data/navigation";
import { DEFAULT_AI_SETTINGS, DEFAULT_KNOWLEDGE_DOCS } from "../data/inewKnowledgeDocs";
import { INITIAL_PUBLICATIONS } from "../data/publications";
import { DEFAULT_CUSTOM_PAGES, DEFAULT_SITE_CONFIG } from "../data/siteControlDefaults";
import type { PortalCapability } from "../types/auth";
import type {
  AiProviderConfig,
  AnnouncementBannerConfig,
  AuditEntry,
  CaseStudyItem,
  CmsState,
  CommitmentArea,
  ConferenceItem,
  CountryRecord,
  CustomPageItem,
  GlossaryEntry,
  HeroBannerConfig,
  HistoryMilestone,
  KnowledgeDoc,
  LatestItem,
  MemberOrg,
  MonitorFigures,
  NavMenuGroup,
  PageContentOverride,
  ParliamentarySignatory,
  PublicationItem,
  SiteGlobalConfig,
  SiteSectionConfig,
  SocialAccount,
  SocialPost,
  TopBarLink,
  WorkflowStatus,
} from "../types/cms";
import { downloadJsonBackup } from "../utils/export";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CMS_STORAGE_KEY = "inew_cms_state_v5";

export interface PendingReviewItem {
  id: string;
  entityType: "latest" | "social" | "publication" | "case_study";
  title: string;
  author?: string;
  date: string;
}

interface CmsContextValue {
  cmsState: CmsState;
  resetCounter: number;
  endorsedCountriesCount: number;
  totalStatesCount: number;
  endorsedStatesPct: number;
  endorsedPopulationPct: number;
  harmRecordedCount: number;
  pendingReviewCount: number;
  pendingReviewItems: PendingReviewItem[];
  publishedLatest: LatestItem[];
  publishedSocialPosts: SocialPost[];
  publishedPublications: PublicationItem[];
  publishedCaseStudies: CaseStudyItem[];
  publishedMembers: MemberOrg[];
  updateCountry: (isoNumeric: string, patch: Partial<CountryRecord>) => boolean;
  bulkImportCountries: (
    updates: Array<{
      identifier: string;
      endorsed?: boolean;
      endorsedDate?: string;
      implementationSteps?: boolean;
      implementationNote?: string;
      harmRecorded?: boolean;
      harmSummary?: string;
      populationM?: number;
    }>
  ) => { matched: number; unmatched: string[] };
  addKnowledgeFile: (doc: KnowledgeDoc) => void;
  deleteKnowledgeFile: (id: string) => boolean;
  updateAiSettings: (patch: Partial<AiProviderConfig>) => boolean;
  updateMonitorFigures: (patch: Partial<MonitorFigures>) => boolean;
  syncMonitorFromEwm: () => boolean;
  upsertLatestItem: (item: LatestItem) => boolean;
  transitionLatestStatus: (
    id: string,
    status: WorkflowStatus,
    opts?: { scheduledAt?: string; reviewerNote?: string }
  ) => boolean;
  deleteLatestItem: (id: string) => boolean;
  upsertSocialPost: (post: SocialPost) => boolean;
  transitionSocialStatus: (
    id: string,
    status: WorkflowStatus,
    opts?: { scheduledAt?: string; reviewerNote?: string }
  ) => boolean;
  deleteSocialPost: (id: string) => boolean;
  upsertPublication: (pub: PublicationItem) => boolean;
  transitionPublicationStatus: (
    id: string,
    status: WorkflowStatus,
    opts?: { scheduledAt?: string; reviewerNote?: string }
  ) => boolean;
  deletePublication: (id: string) => boolean;
  upsertCaseStudy: (item: CaseStudyItem) => boolean;
  transitionCaseStudyStatus: (
    id: string,
    status: WorkflowStatus,
    opts?: { scheduledAt?: string; reviewerNote?: string }
  ) => boolean;
  deleteCaseStudy: (id: string) => boolean;
  upsertMember: (member: MemberOrg) => boolean;
  deleteMember: (id: string) => boolean;
  upsertGlossaryEntry: (entry: GlossaryEntry) => boolean;
  deleteGlossaryEntry: (id: string) => boolean;
  upsertSignatory: (sig: ParliamentarySignatory) => boolean;
  deleteSignatory: (id: string) => boolean;
  updateTopBarLinks: (links: TopBarLink[]) => boolean;
  updateNavigationMenus: (menus: NavMenuGroup[]) => boolean;
  updateSiteSections: (sections: SiteSectionConfig[]) => boolean;
  updateAnnouncementBanner: (banner: AnnouncementBannerConfig) => boolean;
  updateHeroConfig: (hero: HeroBannerConfig) => boolean;
  updateSiteConfig: (patch: Partial<SiteGlobalConfig>) => boolean;
  resetSiteTheme: () => boolean;
  upsertSocialAccount: (acc: SocialAccount) => boolean;
  deleteSocialAccount: (id: string) => boolean;
  upsertCommitmentArea: (area: CommitmentArea) => boolean;
  deleteCommitmentArea: (id: string) => boolean;
  upsertConference: (conf: ConferenceItem) => boolean;
  deleteConference: (id: string) => boolean;
  upsertHistoryMilestone: (item: HistoryMilestone, index?: number) => boolean;
  deleteHistoryMilestone: (index: number) => boolean;
  updatePageOverride: (route: string, override: PageContentOverride) => boolean;
  clearPageOverride: (route: string) => boolean;
  upsertCustomPage: (page: CustomPageItem) => boolean;
  deleteCustomPage: (id: string) => boolean;
  exportJsonBackup: () => void;
  importJsonState: (rawJson: string) => boolean;
  resetDemoData: () => boolean;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function createDefaultState(): CmsState {
  const now = new Date().toISOString();
  return {
    countries: INITIAL_COUNTRIES,
    latestItems: INITIAL_LATEST,
    socialPosts: INITIAL_SOCIAL_POSTS,
    publications: INITIAL_PUBLICATIONS,
    caseStudies: INITIAL_CASE_STUDIES,
    members: INITIAL_MEMBERS,
    glossary: INITIAL_GLOSSARY,
    signatories: INITIAL_SIGNATORIES,
    monitorFigures: INITIAL_MONITOR_FIGURES,
    topBarLinks: DEFAULT_TOP_BAR_LINKS,
    navigationMenus: DEFAULT_NAVIGATION_MENUS,
    siteSections: DEFAULT_SITE_SECTIONS,
    announcementBanner: DEFAULT_ANNOUNCEMENT_BANNER,
    heroConfig: DEFAULT_HERO_CONFIG,
    siteConfig: DEFAULT_SITE_CONFIG,
    socialAccounts: SOCIAL_ACCOUNTS,
    commitmentAreas: COMMITMENT_AREAS,
    conferences: CONFERENCES,
    historyMilestones: HISTORY_TIMELINE,
    pageOverrides: {},
    customPages: DEFAULT_CUSTOM_PAGES,
    knowledgeFiles: DEFAULT_KNOWLEDGE_DOCS,
    aiSettings: DEFAULT_AI_SETTINGS,
    auditLog: [
      {
        id: "audit-seed-1",
        timestamp: now,
        actorName: "Explosive Weapons Monitor Sync",
        actorEmail: "sync@explosiveweaponsmonitor.org",
        actorRole: "researcher",
        entityType: "monitor",
        action: "sync",
        summary: "Synchronised Q2 2026 EWM headline figures & 92 UNODA endorsements.",
      },
    ],
    lastUpdatedAt: now,
  };
}

function loadInitialState(): CmsState {
  const defaults = createDefaultState();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    if (!parsed || !Array.isArray(parsed.countries) || parsed.countries.length < 150) {
      return defaults;
    }
    return {
      ...defaults,
      ...parsed,
      topBarLinks: parsed.topBarLinks?.length ? parsed.topBarLinks : defaults.topBarLinks,
      navigationMenus: parsed.navigationMenus?.length
        ? parsed.navigationMenus
        : defaults.navigationMenus,
      siteSections: parsed.siteSections?.length
        ? parsed.siteSections
        : defaults.siteSections,
      siteConfig: parsed.siteConfig
        ? { ...defaults.siteConfig, ...parsed.siteConfig }
        : defaults.siteConfig,
      socialAccounts: parsed.socialAccounts?.length
        ? parsed.socialAccounts
        : defaults.socialAccounts,
      commitmentAreas: parsed.commitmentAreas?.length
        ? parsed.commitmentAreas
        : defaults.commitmentAreas,
      conferences: parsed.conferences?.length
        ? parsed.conferences
        : defaults.conferences,
      historyMilestones: parsed.historyMilestones?.length
        ? parsed.historyMilestones
        : defaults.historyMilestones,
      pageOverrides: parsed.pageOverrides ?? defaults.pageOverrides,
      customPages: parsed.customPages?.length
        ? parsed.customPages
        : defaults.customPages,
      knowledgeFiles: parsed.knowledgeFiles?.length
        ? parsed.knowledgeFiles
        : defaults.knowledgeFiles,
      aiSettings: parsed.aiSettings
        ? { ...defaults.aiSettings, ...parsed.aiSettings }
        : defaults.aiSettings,
    };
  } catch {
    return defaults;
  }
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const { user, can } = useAuth();
  const { pushToast } = useToast();

  const [cmsState, setCmsState] = useState<CmsState>(loadInitialState);
  const [resetCounter, setResetCounter] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cmsState));
    } catch {
      // Ignore quota errors
    }
  }, [cmsState]);

  // Apply live theme CSS variables across the entire application
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement.style;
    const cfg = cmsState.siteConfig;
    if (cfg?.themeAccentGold) root.setProperty("--color-yellow", cfg.themeAccentGold);
    if (cfg?.themeBrandSky) root.setProperty("--color-sky-accent", cfg.themeBrandSky);
    if (cfg?.themeSurfacePaper) root.setProperty("--color-paper", cfg.themeSurfacePaper);
    if (cfg?.themeInk) root.setProperty("--color-ink", cfg.themeInk);
  }, [cmsState.siteConfig]);

  const requireCap = useCallback(
    (cap: PortalCapability, actionLabel: string): boolean => {
      if (!user) {
        pushToast({
          variant: "error",
          title: "Authentication required",
          description: `Sign in to perform: ${actionLabel}.`,
        });
        return false;
      }
      if (!can(cap)) {
        pushToast({
          variant: "error",
          title: "Permission denied",
          description: `Role "${user.role}" cannot ${actionLabel}.`,
        });
        return false;
      }
      return true;
    },
    [user, can, pushToast]
  );

  const appendAudit = (
    prev: CmsState,
    entry: Omit<AuditEntry, "id" | "timestamp" | "actorName" | "actorEmail" | "actorRole">
  ): AuditEntry[] => {
    const nextEntry: AuditEntry = {
      ...entry,
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actorName: user?.name ?? "System",
      actorEmail: user?.email ?? "system@inew.org",
      actorRole: user?.role ?? "admin",
    };
    return [nextEntry, ...prev.auditLog].slice(0, 120);
  };

  const updateCountry = useCallback(
    (isoNumeric: string, patch: Partial<CountryRecord>): boolean => {
      if (!requireCap("edit_endorsements", "update UN state records")) return false;
      setCmsState((prev) => {
        const target = prev.countries.find((c) => c.isoNumeric === isoNumeric);
        if (!target) return prev;
        const countries = prev.countries.map((c) =>
          c.isoNumeric === isoNumeric ? { ...c, ...patch } : c
        );
        const endorsedTotal = countries.filter((c) => c.endorsed).length;
        return {
          ...prev,
          countries,
          monitorFigures: {
            ...prev.monitorFigures,
            endorsedStatesTarget: endorsedTotal,
          },
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "country",
            entityId: isoNumeric,
            action: "update",
            summary: `Updated state record: ${target.name}`,
            diff: patch.endorsed !== undefined ? `endorsed=${patch.endorsed}` : undefined,
          }),
        };
      });
      pushToast({ variant: "success", title: "State record saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const bulkImportCountries = useCallback(
    (
      updates: Array<{
        identifier: string;
        endorsed?: boolean;
        endorsedDate?: string;
        implementationSteps?: boolean;
        implementationNote?: string;
        harmRecorded?: boolean;
        harmSummary?: string;
        populationM?: number;
      }>
    ): { matched: number; unmatched: string[] } => {
      if (!requireCap("edit_endorsements", "bulk import country globe data")) {
        return { matched: 0, unmatched: [] };
      }
      let matched = 0;
      const unmatched: string[] = [];
      setCmsState((prev) => {
        const lookup = new Map<string, (typeof updates)[number]>();
        for (const row of updates) {
          const k = row.identifier.trim().toLowerCase();
          if (k) lookup.set(k, row);
        }
        const matchedKeys = new Set<string>();
        const countries = prev.countries.map((c) => {
          const candidates = [
            c.isoNumeric.toLowerCase(),
            c.name.toLowerCase(),
            ...(c.atlasNames ?? []).map((a) => a.toLowerCase()),
          ];
          const hitKey = candidates.find((cand) => lookup.has(cand));
          if (!hitKey) return c;
          const u = lookup.get(hitKey)!;
          matchedKeys.add(hitKey);
          matched++;
          return {
            ...c,
            endorsed: u.endorsed !== undefined ? u.endorsed : c.endorsed,
            endorsedDate:
              u.endorsed === false
                ? ""
                : u.endorsedDate !== undefined
                ? u.endorsedDate
                : c.endorsedDate,
            implementationSteps:
              u.implementationSteps !== undefined
                ? u.implementationSteps
                : c.implementationSteps,
            implementationNote:
              u.implementationNote !== undefined && u.implementationNote !== ""
                ? u.implementationNote
                : c.implementationNote,
            harmRecorded:
              u.harmRecorded !== undefined ? u.harmRecorded : c.harmRecorded,
            harmSummary:
              u.harmSummary !== undefined && u.harmSummary !== ""
                ? u.harmSummary
                : c.harmSummary,
            populationM:
              u.populationM !== undefined && !Number.isNaN(u.populationM)
                ? u.populationM
                : c.populationM,
          };
        });
        for (const row of updates) {
          const k = row.identifier.trim().toLowerCase();
          if (k && !matchedKeys.has(k)) unmatched.push(row.identifier);
        }
        const endorsedTotal = countries.filter((c) => c.endorsed).length;
        return {
          ...prev,
          countries,
          monitorFigures: {
            ...prev.monitorFigures,
            endorsedStatesTarget: endorsedTotal,
          },
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "country",
            action: "import",
            summary: `Bulk updated ${matched} state(s) on 3D Globe dataset.`,
          }),
        };
      });
      pushToast({
        variant: matched > 0 ? "success" : "warning",
        title: `Globe data updated (${matched} states matched)`,
        description:
          unmatched.length > 0
            ? `Unmatched: ${unmatched.slice(0, 4).join(", ")}`
            : "All rows applied live to the 3D Globe.",
      });
      return { matched, unmatched };
    },
    [requireCap, pushToast, user]
  );

  const addKnowledgeFile = useCallback(
    (doc: KnowledgeDoc) => {
      setCmsState((prev) => ({
        ...prev,
        knowledgeFiles: [doc, ...prev.knowledgeFiles],
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "knowledge",
          entityId: doc.id,
          action: "import",
          summary: `Attached knowledge document "${doc.filename}" to INEW AI Assistant.`,
        }),
      }));
      pushToast({
        variant: "success",
        title: `Attached ${doc.filename}`,
        description: "The AI Assistant can now reference this file immediately.",
      });
    },
    [pushToast, user]
  );

  const deleteKnowledgeFile = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_sections", "remove AI knowledge file")) return false;
      setCmsState((prev) => {
        const target = prev.knowledgeFiles.find((k) => k.id === id);
        return {
          ...prev,
          knowledgeFiles: prev.knowledgeFiles.filter((k) => k.id !== id),
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "knowledge",
            entityId: id,
            action: "delete",
            summary: `Removed AI knowledge file: ${target?.filename ?? id}`,
          }),
        };
      });
      pushToast({ variant: "info", title: "Knowledge file removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateAiSettings = useCallback(
    (patch: Partial<AiProviderConfig>): boolean => {
      if (!requireCap("manage_sections", "configure AI chatbot provider")) return false;
      setCmsState((prev) => ({
        ...prev,
        aiSettings: { ...prev.aiSettings, ...patch },
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "ai",
          action: "update",
          summary: `Updated AI Assistant provider mode (${patch.providerMode ?? prev.aiSettings.providerMode}).`,
        }),
      }));
      pushToast({ variant: "success", title: "AI Assistant settings saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateMonitorFigures = useCallback(
    (patch: Partial<MonitorFigures>): boolean => {
      if (!requireCap("sync_monitor", "edit Monitor headline figures")) return false;
      setCmsState((prev) => ({
        ...prev,
        monitorFigures: {
          ...prev.monitorFigures,
          ...patch,
          lastSyncedAt: new Date().toISOString(),
        },
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "monitor",
          action: "update",
          summary: "Updated Explosive Weapons Monitor headline figures.",
        }),
      }));
      pushToast({ variant: "success", title: "Monitor figures updated" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const syncMonitorFromEwm = useCallback((): boolean => {
    if (!requireCap("sync_monitor", "sync Explosive Weapons Monitor feed")) return false;
    const now = new Date().toISOString();
    setCmsState((prev) => {
      const endorsedTotal = prev.countries.filter((c) => c.endorsed).length;
      return {
        ...prev,
        monitorFigures: {
          ...INITIAL_MONITOR_FIGURES,
          endorsedStatesTarget: endorsedTotal,
          lastSyncedAt: now,
        },
        lastUpdatedAt: now,
        auditLog: appendAudit(prev, {
          entityType: "monitor",
          action: "sync",
          summary: "Synced Q2 2026 figures from explosiveweaponsmonitor.org (5,008 incidents · 54 countries/territories).",
        }),
      };
    });
    pushToast({
      variant: "success",
      title: "Explosive Weapons Monitor synced",
      description: "Q2 2026 bulletin figures & UNODA endorsement totals refreshed.",
    });
    return true;
  }, [requireCap, pushToast, user]);

  const sanitizeWorkflowForActor = (requested: WorkflowStatus): WorkflowStatus => {
    if (can("publish_content")) return requested;
    // Member / Researcher cannot directly publish or archive; cap to draft or in_review
    if (requested === "published" || requested === "scheduled" || requested === "archived") {
      return "in_review";
    }
    return requested;
  };

  const upsertLatestItem = useCallback(
    (item: LatestItem): boolean => {
      if (!requireCap("submit_for_review", "create or edit news/updates")) return false;
      const status = sanitizeWorkflowForActor(item.status);
      const nextItem: LatestItem = {
        ...item,
        status,
        authorName: item.authorName ?? user?.name,
        authorRole: item.authorRole ?? user?.role,
      };
      setCmsState((prev) => {
        const exists = prev.latestItems.some((x) => x.id === nextItem.id);
        const latestItems = exists
          ? prev.latestItems.map((x) => (x.id === nextItem.id ? nextItem : x))
          : [nextItem, ...prev.latestItems];
        return {
          ...prev,
          latestItems,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "latest",
            entityId: nextItem.id,
            action: status === "published" ? "publish" : exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Created"} ${nextItem.kind}: "${nextItem.title}" [${status}]`,
          }),
        };
      });
      pushToast({
        variant: "success",
        title: status === "in_review" && !can("publish_content") ? "Submitted for review" : "Latest item saved",
        description: nextItem.title,
      });
      return true;
    },
    [requireCap, can, pushToast, user]
  );

  const transitionLatestStatus = useCallback(
    (
      id: string,
      status: WorkflowStatus,
      opts?: { scheduledAt?: string; reviewerNote?: string }
    ): boolean => {
      const needsPublishCap =
        status === "published" || status === "scheduled" || status === "archived";
      if (needsPublishCap) {
        if (!requireCap("publish_content", `set status to ${status}`)) return false;
      } else if (!requireCap("submit_for_review", `set status to ${status}`)) {
        return false;
      }

      setCmsState((prev) => {
        const target = prev.latestItems.find((x) => x.id === id);
        if (!target) return prev;
        const latestItems = prev.latestItems.map((x) =>
          x.id === id
            ? {
                ...x,
                status,
                scheduledAt: opts?.scheduledAt ?? x.scheduledAt,
                reviewerNote: opts?.reviewerNote ?? x.reviewerNote,
              }
            : x
        );
        return {
          ...prev,
          latestItems,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "latest",
            entityId: id,
            action: status === "published" ? "publish" : status === "scheduled" ? "schedule" : status === "archived" ? "archive" : "review",
            summary: `Moved "${target.title}" from ${target.status} to ${status}`,
          }),
        };
      });
      pushToast({ variant: "success", title: `Status updated to ${status}` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteLatestItem = useCallback(
    (id: string): boolean => {
      if (!requireCap("publish_content", "delete news/update items")) return false;
      setCmsState((prev) => {
        const target = prev.latestItems.find((x) => x.id === id);
        if (!target) return prev;
        return {
          ...prev,
          latestItems: prev.latestItems.filter((x) => x.id !== id),
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "latest",
            entityId: id,
            action: "delete",
            summary: `Deleted latest item: "${target.title}"`,
          }),
        };
      });
      pushToast({ variant: "info", title: "Latest item removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertSocialPost = useCallback(
    (post: SocialPost): boolean => {
      if (!requireCap("submit_for_review", "create or edit social posts")) return false;
      const status = sanitizeWorkflowForActor(post.status);
      const nextPost: SocialPost = { ...post, status };
      setCmsState((prev) => {
        const exists = prev.socialPosts.some((p) => p.id === nextPost.id);
        const socialPosts = exists
          ? prev.socialPosts.map((p) => (p.id === nextPost.id ? nextPost : p))
          : [nextPost, ...prev.socialPosts];
        return {
          ...prev,
          socialPosts,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "social",
            entityId: nextPost.id,
            action: status === "published" ? "publish" : exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Created"} ${nextPost.platform} post (${nextPost.handle}) [${status}]`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Social post saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const transitionSocialStatus = useCallback(
    (
      id: string,
      status: WorkflowStatus,
      opts?: { scheduledAt?: string; reviewerNote?: string }
    ): boolean => {
      const needsPublishCap =
        status === "published" || status === "scheduled" || status === "archived";
      if (needsPublishCap) {
        if (!requireCap("publish_content", `set social post to ${status}`)) return false;
      } else if (!requireCap("submit_for_review", `set social post to ${status}`)) {
        return false;
      }
      setCmsState((prev) => ({
        ...prev,
        socialPosts: prev.socialPosts.map((p) =>
          p.id === id
            ? {
                ...p,
                status,
                scheduledAt: opts?.scheduledAt ?? p.scheduledAt,
                reviewerNote: opts?.reviewerNote ?? p.reviewerNote,
              }
            : p
        ),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "social",
          entityId: id,
          action: status === "published" ? "publish" : "review",
          summary: `Changed social post ${id} status to ${status}`,
        }),
      }));
      pushToast({ variant: "success", title: `Social post moved to ${status}` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteSocialPost = useCallback(
    (id: string): boolean => {
      if (!requireCap("publish_content", "delete social posts")) return false;
      setCmsState((prev) => ({
        ...prev,
        socialPosts: prev.socialPosts.filter((p) => p.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "social",
          entityId: id,
          action: "delete",
          summary: `Deleted social post ${id}`,
        }),
      }));
      pushToast({ variant: "info", title: "Social post removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertPublication = useCallback(
    (pub: PublicationItem): boolean => {
      if (!requireCap("submit_for_review", "create or edit publications")) return false;
      const status = sanitizeWorkflowForActor(pub.status);
      const nextPub: PublicationItem = { ...pub, status };
      setCmsState((prev) => {
        const exists = prev.publications.some((p) => p.id === nextPub.id);
        const publications = exists
          ? prev.publications.map((p) => (p.id === nextPub.id ? nextPub : p))
          : [nextPub, ...prev.publications];
        return {
          ...prev,
          publications,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "publication",
            entityId: nextPub.id,
            action: status === "published" ? "publish" : exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Created"} publication: "${nextPub.title}" [${status}]`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Publication saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const transitionPublicationStatus = useCallback(
    (
      id: string,
      status: WorkflowStatus,
      opts?: { scheduledAt?: string; reviewerNote?: string }
    ): boolean => {
      const needsPublishCap =
        status === "published" || status === "scheduled" || status === "archived";
      if (needsPublishCap) {
        if (!requireCap("publish_content", `set publication to ${status}`)) return false;
      } else if (!requireCap("submit_for_review", `set publication to ${status}`)) {
        return false;
      }
      setCmsState((prev) => ({
        ...prev,
        publications: prev.publications.map((p) =>
          p.id === id
            ? {
                ...p,
                status,
                scheduledAt: opts?.scheduledAt ?? p.scheduledAt,
                reviewerNote: opts?.reviewerNote ?? p.reviewerNote,
              }
            : p
        ),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "publication",
          entityId: id,
          action: status === "published" ? "publish" : "review",
          summary: `Changed publication ${id} status to ${status}`,
        }),
      }));
      pushToast({ variant: "success", title: `Publication moved to ${status}` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deletePublication = useCallback(
    (id: string): boolean => {
      if (!requireCap("publish_content", "delete publications")) return false;
      setCmsState((prev) => ({
        ...prev,
        publications: prev.publications.filter((p) => p.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "publication",
          entityId: id,
          action: "delete",
          summary: `Deleted publication ${id}`,
        }),
      }));
      pushToast({ variant: "info", title: "Publication removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertCaseStudy = useCallback(
    (item: CaseStudyItem): boolean => {
      if (!requireCap("submit_for_review", "create or edit case studies & survivor stories"))
        return false;
      const status = sanitizeWorkflowForActor(item.status);
      const nextItem: CaseStudyItem = { ...item, status };
      setCmsState((prev) => {
        const exists = prev.caseStudies.some((c) => c.id === nextItem.id);
        const caseStudies = exists
          ? prev.caseStudies.map((c) => (c.id === nextItem.id ? nextItem : c))
          : [nextItem, ...prev.caseStudies];
        return {
          ...prev,
          caseStudies,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "case_study",
            entityId: nextItem.id,
            action: status === "published" ? "publish" : exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Created"} ${nextItem.kind}: "${nextItem.title}" [${status}]`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Case study / survivor story saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const transitionCaseStudyStatus = useCallback(
    (
      id: string,
      status: WorkflowStatus,
      opts?: { scheduledAt?: string; reviewerNote?: string }
    ): boolean => {
      const needsPublishCap =
        status === "published" || status === "scheduled" || status === "archived";
      if (needsPublishCap) {
        if (!requireCap("publish_content", `set case study to ${status}`)) return false;
      } else if (!requireCap("submit_for_review", `set case study to ${status}`)) {
        return false;
      }
      setCmsState((prev) => ({
        ...prev,
        caseStudies: prev.caseStudies.map((c) =>
          c.id === id
            ? {
                ...c,
                status,
                scheduledAt: opts?.scheduledAt ?? c.scheduledAt,
                reviewerNote: opts?.reviewerNote ?? c.reviewerNote,
              }
            : c
        ),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "case_study",
          entityId: id,
          action: status === "published" ? "publish" : "review",
          summary: `Changed case study ${id} status to ${status}`,
        }),
      }));
      pushToast({ variant: "success", title: `Case study moved to ${status}` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteCaseStudy = useCallback(
    (id: string): boolean => {
      if (!requireCap("publish_content", "delete case studies")) return false;
      setCmsState((prev) => ({
        ...prev,
        caseStudies: prev.caseStudies.filter((c) => c.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "case_study",
          entityId: id,
          action: "delete",
          summary: `Deleted case study ${id}`,
        }),
      }));
      pushToast({ variant: "info", title: "Case study removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertMember = useCallback(
    (member: MemberOrg): boolean => {
      if (!requireCap("manage_members", "manage INEW member organisations")) return false;
      setCmsState((prev) => {
        const exists = prev.members.some((m) => m.id === member.id);
        const members = exists
          ? prev.members.map((m) => (m.id === member.id ? member : m))
          : [member, ...prev.members];
        return {
          ...prev,
          members,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "member",
            entityId: member.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} member organisation: ${member.name}`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Member organisation saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteMember = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_members", "remove INEW member organisations")) return false;
      setCmsState((prev) => {
        const target = prev.members.find((m) => m.id === id);
        return {
          ...prev,
          members: prev.members.filter((m) => m.id !== id),
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "member",
            entityId: id,
            action: "delete",
            summary: `Removed member organisation: ${target?.name ?? id}`,
          }),
        };
      });
      pushToast({ variant: "info", title: "Member organisation removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertGlossaryEntry = useCallback(
    (entry: GlossaryEntry): boolean => {
      if (!requireCap("manage_glossary", "edit glossary terms")) return false;
      setCmsState((prev) => {
        const exists = prev.glossary.some((g) => g.id === entry.id);
        const glossary = exists
          ? prev.glossary.map((g) => (g.id === entry.id ? entry : g))
          : [entry, ...prev.glossary];
        return {
          ...prev,
          glossary,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "glossary",
            entityId: entry.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} glossary term: "${entry.term}"`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Glossary term saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteGlossaryEntry = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_glossary", "delete glossary terms")) return false;
      setCmsState((prev) => ({
        ...prev,
        glossary: prev.glossary.filter((g) => g.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "glossary",
          entityId: id,
          action: "delete",
          summary: `Deleted glossary entry ${id}`,
        }),
      }));
      pushToast({ variant: "info", title: "Glossary term removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertSignatory = useCallback(
    (sig: ParliamentarySignatory): boolean => {
      if (!requireCap("manage_signatories", "manage parliamentary appeal signatories"))
        return false;
      setCmsState((prev) => {
        const exists = prev.signatories.some((s) => s.id === sig.id);
        const signatories = exists
          ? prev.signatories.map((s) => (s.id === sig.id ? sig : s))
          : [sig, ...prev.signatories];
        return {
          ...prev,
          signatories,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "signatory",
            entityId: sig.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} parliamentary signatory: ${sig.name} (${sig.country})`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Signatory saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteSignatory = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_signatories", "remove parliamentary signatories")) return false;
      setCmsState((prev) => ({
        ...prev,
        signatories: prev.signatories.filter((s) => s.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "signatory",
          entityId: id,
          action: "delete",
          summary: `Removed signatory ${id}`,
        }),
      }));
      pushToast({ variant: "info", title: "Signatory removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateTopBarLinks = useCallback(
    (topBarLinks: TopBarLink[]): boolean => {
      if (!requireCap("manage_menus", "modify top bar links")) return false;
      setCmsState((prev) => ({
        ...prev,
        topBarLinks,
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "navigation",
          action: "update",
          summary: `Updated Top Utility Bar links (${topBarLinks.length} items).`,
        }),
      }));
      pushToast({ variant: "success", title: "Top bar navigation updated live" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateNavigationMenus = useCallback(
    (navigationMenus: NavMenuGroup[]): boolean => {
      if (!requireCap("manage_menus", "modify header dropdown menus")) return false;
      setCmsState((prev) => ({
        ...prev,
        navigationMenus,
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "navigation",
          action: "update",
          summary: `Updated Primary Header Dropdown Menus (${navigationMenus.length} groups).`,
        }),
      }));
      pushToast({
        variant: "success",
        title: "Navigation dropdowns updated live",
        description: "Public header dropdowns now reflect your changes immediately.",
      });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateSiteSections = useCallback(
    (siteSections: SiteSectionConfig[]): boolean => {
      if (!requireCap("manage_sections", "reorder or toggle page sections")) return false;
      setCmsState((prev) => ({
        ...prev,
        siteSections,
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "sections",
          action: "update",
          summary: "Updated homepage section visibility and ordering.",
        }),
      }));
      pushToast({ variant: "success", title: "Site sections updated" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateAnnouncementBanner = useCallback(
    (announcementBanner: AnnouncementBannerConfig): boolean => {
      if (!requireCap("manage_sections", "edit announcement banner")) return false;
      setCmsState((prev) => ({
        ...prev,
        announcementBanner,
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "sections",
          action: "update",
          summary: `Updated announcement banner (enabled=${announcementBanner.enabled}).`,
        }),
      }));
      pushToast({ variant: "success", title: "Announcement banner updated" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateHeroConfig = useCallback(
    (heroConfig: HeroBannerConfig): boolean => {
      if (!requireCap("manage_sections", "edit hero & spotlight content")) return false;
      setCmsState((prev) => ({
        ...prev,
        heroConfig,
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "sections",
          action: "update",
          summary: "Updated homepage hero & spotlight configuration.",
        }),
      }));
      pushToast({ variant: "success", title: "Hero content updated" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updateSiteConfig = useCallback(
    (patch: Partial<SiteGlobalConfig>): boolean => {
      if (!requireCap("manage_sections", "update global site configuration")) return false;
      setCmsState((prev) => ({
        ...prev,
        siteConfig: { ...prev.siteConfig, ...patch },
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "site_config",
          action: "update",
          summary: "Updated global site identity, theme palette, or feature switches.",
        }),
      }));
      pushToast({ variant: "success", title: "Global site settings updated" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const resetSiteTheme = useCallback((): boolean => {
    if (!requireCap("manage_sections", "reset site palette")) return false;
    setCmsState((prev) => ({
      ...prev,
      siteConfig: {
        ...prev.siteConfig,
        themeAccentGold: DEFAULT_SITE_CONFIG.themeAccentGold,
        themeBrandSky: DEFAULT_SITE_CONFIG.themeBrandSky,
        themeSurfacePaper: DEFAULT_SITE_CONFIG.themeSurfacePaper,
        themeInk: DEFAULT_SITE_CONFIG.themeInk,
      },
      lastUpdatedAt: new Date().toISOString(),
      auditLog: appendAudit(prev, {
        entityType: "site_config",
        action: "reset",
        summary: "Restored official INEW brand color palette.",
      }),
    }));
    pushToast({ variant: "info", title: "Official INEW palette restored" });
    return true;
  }, [requireCap, pushToast, user]);

  const upsertSocialAccount = useCallback(
    (acc: SocialAccount): boolean => {
      if (!requireCap("manage_sections", "edit social channels")) return false;
      setCmsState((prev) => {
        const exists = prev.socialAccounts.some((s) => s.id === acc.id);
        return {
          ...prev,
          socialAccounts: exists
            ? prev.socialAccounts.map((s) => (s.id === acc.id ? acc : s))
            : [acc, ...prev.socialAccounts],
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "social_account",
            entityId: acc.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} ${acc.org} ${acc.platform} (${acc.handle}).`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Social channel saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteSocialAccount = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_sections", "delete social channel")) return false;
      setCmsState((prev) => ({
        ...prev,
        socialAccounts: prev.socialAccounts.filter((s) => s.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "social_account",
          entityId: id,
          action: "delete",
          summary: `Removed social channel ${id}.`,
        }),
      }));
      pushToast({ variant: "info", title: "Social channel deleted" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertCommitmentArea = useCallback(
    (area: CommitmentArea): boolean => {
      if (!requireCap("manage_sections", "edit Declaration commitment areas")) return false;
      setCmsState((prev) => {
        const exists = prev.commitmentAreas.some((a) => a.id === area.id);
        return {
          ...prev,
          commitmentAreas: exists
            ? prev.commitmentAreas.map((a) => (a.id === area.id ? area : a))
            : [...prev.commitmentAreas, area],
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "declaration",
            entityId: area.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} Commitment Area ${area.number}: ${area.title}.`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Commitment Area saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteCommitmentArea = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_sections", "delete commitment area")) return false;
      setCmsState((prev) => ({
        ...prev,
        commitmentAreas: prev.commitmentAreas.filter((a) => a.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "declaration",
          entityId: id,
          action: "delete",
          summary: `Deleted Commitment Area ${id}.`,
        }),
      }));
      pushToast({ variant: "info", title: "Commitment Area removed" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertConference = useCallback(
    (conf: ConferenceItem): boolean => {
      if (!requireCap("manage_sections", "edit Declaration conferences")) return false;
      setCmsState((prev) => {
        const exists = prev.conferences.some((c) => c.id === conf.id);
        return {
          ...prev,
          conferences: exists
            ? prev.conferences.map((c) => (c.id === conf.id ? conf : c))
            : [conf, ...prev.conferences],
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "conference",
            entityId: conf.id,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Added"} Conference: ${conf.title}.`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Conference saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteConference = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_sections", "delete conference")) return false;
      setCmsState((prev) => ({
        ...prev,
        conferences: prev.conferences.filter((c) => c.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "conference",
          entityId: id,
          action: "delete",
          summary: `Deleted conference ${id}.`,
        }),
      }));
      pushToast({ variant: "info", title: "Conference deleted" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertHistoryMilestone = useCallback(
    (item: HistoryMilestone, index?: number): boolean => {
      if (!requireCap("manage_sections", "edit history timeline")) return false;
      setCmsState((prev) => {
        const list = [...prev.historyMilestones];
        if (typeof index === "number" && index >= 0 && index < list.length) {
          list[index] = item;
        } else {
          list.push(item);
        }
        return {
          ...prev,
          historyMilestones: list,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "history",
            action: typeof index === "number" ? "update" : "create",
            summary: `${typeof index === "number" ? "Updated" : "Added"} milestone (${item.year}): ${item.title}.`,
          }),
        };
      });
      pushToast({ variant: "success", title: "Timeline milestone saved" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteHistoryMilestone = useCallback(
    (index: number): boolean => {
      if (!requireCap("manage_sections", "delete history milestone")) return false;
      setCmsState((prev) => ({
        ...prev,
        historyMilestones: prev.historyMilestones.filter((_, idx) => idx !== index),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "history",
          action: "delete",
          summary: `Removed timeline milestone #${index + 1}.`,
        }),
      }));
      pushToast({ variant: "info", title: "Timeline milestone deleted" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const updatePageOverride = useCallback(
    (route: string, override: PageContentOverride): boolean => {
      if (!requireCap("manage_sections", "customize public page content")) return false;
      setCmsState((prev) => ({
        ...prev,
        pageOverrides: { ...prev.pageOverrides, [route]: { ...override, route } },
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "page_content",
          entityId: route,
          action: "update",
          summary: `Customized live header & banner content on ${route}.`,
        }),
      }));
      pushToast({ variant: "success", title: `Page ${route} updated live` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const clearPageOverride = useCallback(
    (route: string): boolean => {
      if (!requireCap("manage_sections", "reset page override")) return false;
      setCmsState((prev) => {
        const next = { ...prev.pageOverrides };
        delete next[route];
        return {
          ...prev,
          pageOverrides: next,
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "page_content",
            entityId: route,
            action: "reset",
            summary: `Restored default copy on ${route}.`,
          }),
        };
      });
      pushToast({ variant: "info", title: `Restored defaults for ${route}` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const upsertCustomPage = useCallback(
    (page: CustomPageItem): boolean => {
      if (!requireCap("manage_sections", "create or edit custom pages")) return false;
      const cleanSlug = page.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      if (!cleanSlug) return false;
      const normalized: CustomPageItem = {
        ...page,
        slug: cleanSlug,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setCmsState((prev) => {
        const exists = prev.customPages.some((p) => p.id === normalized.id);
        return {
          ...prev,
          customPages: exists
            ? prev.customPages.map((p) => (p.id === normalized.id ? normalized : p))
            : [normalized, ...prev.customPages],
          lastUpdatedAt: new Date().toISOString(),
          auditLog: appendAudit(prev, {
            entityType: "custom_page",
            entityId: normalized.slug,
            action: exists ? "update" : "create",
            summary: `${exists ? "Updated" : "Created"} custom page /p/${normalized.slug} (${normalized.status}).`,
          }),
        };
      });
      pushToast({ variant: "success", title: `Custom page /p/${cleanSlug} saved` });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const deleteCustomPage = useCallback(
    (id: string): boolean => {
      if (!requireCap("manage_sections", "delete custom page")) return false;
      setCmsState((prev) => ({
        ...prev,
        customPages: prev.customPages.filter((p) => p.id !== id),
        lastUpdatedAt: new Date().toISOString(),
        auditLog: appendAudit(prev, {
          entityType: "custom_page",
          entityId: id,
          action: "delete",
          summary: `Deleted custom page ${id}.`,
        }),
      }));
      pushToast({ variant: "info", title: "Custom page deleted" });
      return true;
    },
    [requireCap, pushToast, user]
  );

  const exportJsonBackup = useCallback(() => {
    if (!requireCap("export_import", "export Article 36 CMS backup")) return;
    const sanitized: CmsState = {
      ...cmsState,
      aiSettings: { ...cmsState.aiSettings, apiKey: "" },
    };
    downloadJsonBackup(sanitized);
    pushToast({
      variant: "success",
      title: "Article 36 JSON backup exported",
      description: "Full portable snapshot downloaded (API keys excluded).",
    });
  }, [requireCap, cmsState, pushToast]);

  const importJsonState = useCallback(
    (rawJson: string): boolean => {
      if (!requireCap("export_import", "import JSON snapshot")) return false;
      try {
        const parsed = JSON.parse(rawJson) as { data?: CmsState } | CmsState;
        const incoming = "data" in parsed && parsed.data ? parsed.data : (parsed as CmsState);
        if (!Array.isArray(incoming.countries) || !Array.isArray(incoming.navigationMenus)) {
          throw new Error("Invalid INEW CMS snapshot structure.");
        }
        setCmsState({
          ...createDefaultState(),
          ...incoming,
          lastUpdatedAt: new Date().toISOString(),
        });
        setResetCounter((c) => c + 1);
        pushToast({ variant: "success", title: "Snapshot imported successfully" });
        return true;
      } catch (err) {
        pushToast({
          variant: "error",
          title: "Import failed",
          description: err instanceof Error ? err.message : "Invalid JSON file",
        });
        return false;
      }
    },
    [requireCap, pushToast]
  );

  const resetDemoData = useCallback((): boolean => {
    if (!requireCap("reset_demo", "reset CMS demo data")) return false;
    const fresh = createDefaultState();
    setCmsState(fresh);
    setResetCounter((c) => c + 1);
    pushToast({
      variant: "info",
      title: "Demo state reset",
      description: "All 193 UN states, 58 members, and editorial content restored.",
    });
    return true;
  }, [requireCap, pushToast]);

  const metrics = useMemo(() => {
    const endorsedCountries = cmsState.countries.filter((c) => c.endorsed);
    const endorsedCountriesCount = endorsedCountries.length;
    const totalStatesCount = cmsState.countries.length || 193;
    const endorsedStatesPct = Math.round((endorsedCountriesCount / totalStatesCount) * 100);
    const totalPop = cmsState.countries.reduce((acc, c) => acc + (c.populationM || 0), 0);
    const endorsedPop = endorsedCountries.reduce((acc, c) => acc + (c.populationM || 0), 0);
    const endorsedPopulationPct =
      totalPop > 0 ? Math.round((endorsedPop / totalPop) * 100) : 0;
    const harmRecordedCount = cmsState.countries.filter((c) => c.harmRecorded).length;

    const pendingReviewItems: PendingReviewItem[] = [
      ...cmsState.latestItems
        .filter((i) => i.status === "in_review")
        .map((i) => ({
          id: i.id,
          entityType: "latest" as const,
          title: i.title,
          author: i.authorName,
          date: i.date,
        })),
      ...cmsState.socialPosts
        .filter((s) => s.status === "in_review")
        .map((s) => ({
          id: s.id,
          entityType: "social" as const,
          title: `${s.platform}: ${s.text.slice(0, 60)}`,
          author: s.handle,
          date: s.date,
        })),
      ...cmsState.publications
        .filter((p) => p.status === "in_review")
        .map((p) => ({
          id: p.id,
          entityType: "publication" as const,
          title: p.title,
          author: p.authorOrg,
          date: String(p.year),
        })),
      ...cmsState.caseStudies
        .filter((c) => c.status === "in_review")
        .map((c) => ({
          id: c.id,
          entityType: "case_study" as const,
          title: c.title,
          author: c.sourceOrg,
          date: c.date,
        })),
    ];

    const publishedLatest = [...cmsState.latestItems]
      .filter((i) => i.status === "published")
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate));

    const publishedSocialPosts = [...cmsState.socialPosts]
      .filter((s) => s.status === "published")
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate));

    const publishedPublications = [...cmsState.publications]
      .filter((p) => p.status === "published")
      .sort((a, b) => b.year - a.year);

    const publishedCaseStudies = cmsState.caseStudies.filter(
      (c) => c.status === "published"
    );

    const publishedMembers = cmsState.members.filter((m) => m.status === "published");

    return {
      endorsedCountriesCount,
      totalStatesCount,
      endorsedStatesPct,
      endorsedPopulationPct,
      harmRecordedCount,
      pendingReviewCount: pendingReviewItems.length,
      pendingReviewItems,
      publishedLatest,
      publishedSocialPosts,
      publishedPublications,
      publishedCaseStudies,
      publishedMembers,
    };
  }, [cmsState]);

  const value = useMemo<CmsContextValue>(
    () => ({
      cmsState,
      resetCounter,
      ...metrics,
      updateCountry,
      bulkImportCountries,
      addKnowledgeFile,
      deleteKnowledgeFile,
      updateAiSettings,
      updateMonitorFigures,
      syncMonitorFromEwm,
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
      upsertMember,
      deleteMember,
      upsertGlossaryEntry,
      deleteGlossaryEntry,
      upsertSignatory,
      deleteSignatory,
      updateTopBarLinks,
      updateNavigationMenus,
      updateSiteSections,
      updateAnnouncementBanner,
      updateHeroConfig,
      updateSiteConfig,
      resetSiteTheme,
      upsertSocialAccount,
      deleteSocialAccount,
      upsertCommitmentArea,
      deleteCommitmentArea,
      upsertConference,
      deleteConference,
      upsertHistoryMilestone,
      deleteHistoryMilestone,
      updatePageOverride,
      clearPageOverride,
      upsertCustomPage,
      deleteCustomPage,
      exportJsonBackup,
      importJsonState,
      resetDemoData,
    }),
    [
      cmsState,
      resetCounter,
      metrics,
      updateCountry,
      bulkImportCountries,
      addKnowledgeFile,
      deleteKnowledgeFile,
      updateAiSettings,
      updateMonitorFigures,
      syncMonitorFromEwm,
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
      upsertMember,
      deleteMember,
      upsertGlossaryEntry,
      deleteGlossaryEntry,
      upsertSignatory,
      deleteSignatory,
      updateTopBarLinks,
      updateNavigationMenus,
      updateSiteSections,
      updateAnnouncementBanner,
      updateHeroConfig,
      updateSiteConfig,
      resetSiteTheme,
      upsertSocialAccount,
      deleteSocialAccount,
      upsertCommitmentArea,
      deleteCommitmentArea,
      upsertConference,
      deleteConference,
      upsertHistoryMilestone,
      deleteHistoryMilestone,
      updatePageOverride,
      clearPageOverride,
      upsertCustomPage,
      deleteCustomPage,
      exportJsonBackup,
      importJsonState,
      resetDemoData,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used within a CmsProvider");
  }
  return ctx;
}
