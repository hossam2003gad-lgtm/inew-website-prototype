import type { PortalRole } from "./auth";
import type { LocaleCode, LocalizedString } from "./i18n";

export type WorkflowStatus =
  | "draft"
  | "in_review"
  | "scheduled"
  | "published"
  | "archived";

export interface CountryRecord {
  isoNumeric: string;
  name: string;
  atlasNames?: string[];
  region?: string;
  endorsed: boolean;
  endorsedDate: string; // YYYY-MM or ""
  implementationSteps: boolean;
  implementationNote: string;
  harmRecorded: boolean;
  harmSummary: string;
  populationM: number;
  membersActive: string[];
  parliamentaryAsk: string;
  unodaGoodPracticeUrl?: string;
}

export type LatestKind =
  | "Endorsement"
  | "Data"
  | "Research"
  | "News"
  | "Press release"
  | "Publication"
  | "Statement"
  | "Event"
  | "In the media";

export type SocialPlatform =
  | "X"
  | "Bluesky"
  | "LinkedIn"
  | "Facebook"
  | "Website"
  | "Mailchimp";

export interface LatestItem {
  id: string;
  date: string;
  isoDate: string;
  kind: LatestKind;
  title: string;
  summary: string;
  source: "INEW" | "EWM" | "Member";
  url: string;
  status: WorkflowStatus;
  scheduledAt?: string;
  authorName?: string;
  authorRole?: PortalRole;
  reviewerNote?: string;
  localizedTitle?: Partial<Record<LocaleCode, string>>;
  localizedSummary?: Partial<Record<LocaleCode, string>>;
  platform?: SocialPlatform;
  handle?: string;
  featured?: boolean;
}

export interface SocialAccount {
  id: string;
  org: "INEW" | "EWM";
  platform: SocialPlatform | "Podcast" | "Email";
  handle: string;
  displayName?: string;
  url: string;
  alternateUrl?: string;
  followers?: number;
  postsCount?: number;
  statusNote: string;
}

export interface SocialPost {
  id: string;
  organization: "INEW" | "Explosive Weapons Monitor";
  handle: string;
  platform: SocialPlatform;
  isRepost: boolean;
  originalAuthor: string;
  date: string;
  isoDate: string;
  text: string;
  translatedText?: Partial<Record<LocaleCode, string>>;
  sourceUrl: string;
  status: WorkflowStatus;
  scheduledAt?: string;
  reviewerNote?: string;
  featured?: boolean;
}

export type PublicationTheme =
  | "Health"
  | "Children"
  | "Infrastructure"
  | "Victim assistance"
  | "Data"
  | "Explosive remnants of war"
  | "Political Declaration"
  | "Explosive Weapons Use";

export type PublicationType =
  | "Report"
  | "Annual Report"
  | "Briefing"
  | "Briefing Paper"
  | "Fragments article"
  | "Statement"
  | "Submission"
  | "Working Paper"
  | "Survey";

export interface PublicationItem {
  id: string;
  title: string;
  theme: PublicationTheme;
  type: PublicationType;
  country: string;
  year: number;
  dateLabel?: string;
  source: "INEW" | "Explosive Weapons Monitor" | "Member";
  authorOrg?: string;
  summary: string;
  keyFindings?: string[];
  url: string;
  pdfUrl?: string | null;
  status: WorkflowStatus;
  scheduledAt?: string;
  reviewerNote?: string;
}

export interface CaseStudyItem {
  id: string;
  title: string;
  kind: "Case Study" | "Survivor Story" | "Field Dispatch" | "Staff Story";
  country: string;
  date: string;
  summary: string;
  fullStory: string;
  impactAreas: string[];
  sourceOrg: string;
  sourceUrl?: string;
  status: WorkflowStatus;
  scheduledAt?: string;
  reviewerNote?: string;
}

export interface MemberOrg {
  id: string;
  name: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  focus: string;
  website: string | null;
  inewProfileUrl?: string;
  steeringCommittee: boolean;
  category: "Steering Committee" | "Member Organization";
  status: WorkflowStatus;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  shortDef: string;
  fullDef: string;
  localizedTerm?: Partial<Record<LocaleCode, string>>;
  localizedShortDef?: Partial<Record<LocaleCode, string>>;
  localizedFullDef?: Partial<Record<LocaleCode, string>>;
}

export interface CommitmentArea {
  id: string;
  number: string;
  title: string;
  summary: string;
  declarationText: string;
  inPractice: string;
  goodImplementation: string;
  stateExamples: string;
  unodaRepoUrl?: string;
  monitorSurvey: string;
  inewAsk: string;
}

export interface ConferenceItem {
  id: string;
  title: string;
  dates: string;
  location: string;
  organizers: string;
  summary: string;
  outcomes: string[];
  sourceUrls: string[];
}

export interface ParliamentarySignatory {
  id: string;
  name: string;
  role: string;
  parliament: string;
  country: string;
  signedDate: string;
}

export interface TimelineStep {
  label: string;
  isoCutoff: string;
  headlineCount: number;
}

export interface HistoryMilestone {
  year: string;
  title: string;
  body: string;
  role: string;
}

export interface MonitorFigures {
  periodLabel: string;
  civilianCasualtiesStr: string;
  fatalitiesCount: number;
  incidentsCount: number;
  injuriesRangeStr: string;
  harmCountriesCount: number;
  endorsedStatesTarget: number;
  infrastructureIncidentsCount: number;
  lastSyncedAt: string;
  sourceName: string;
  sourceUrl: string;
}

export interface NavChildItem {
  id: string;
  label: LocalizedString;
  description?: LocalizedString;
  to: string;
  external?: boolean;
  badge?: LocalizedString;
  visible: boolean;
  order: number;
}

export interface NavMenuGroup {
  id: string;
  label: LocalizedString;
  to: string;
  visible: boolean;
  order: number;
  children: NavChildItem[];
}

export interface TopBarLink {
  id: string;
  label: LocalizedString;
  to: string;
  external?: boolean;
  visible: boolean;
  order: number;
}

export type SiteSectionKey =
  | "announcement"
  | "hero"
  | "monitor_kpis"
  | "world_map"
  | "ewm_hub"
  | "latest_social"
  | "making_difference"
  | "take_action"
  | "members_wall"
  | "newsletter";

export interface SiteGlobalConfig {
  siteTitle: LocalizedString;
  tagline: LocalizedString;
  contactEmail: string;
  podcastUrl: string;
  newsletterArchiveUrl: string;
  headerCtaLabel: LocalizedString;
  headerCtaTo: string;
  footerHostedBy: LocalizedString;
  footerCopyright: LocalizedString;
  chatbotEnabled: boolean;
  newsletterBarEnabled: boolean;
  cookieBannerEnabled: boolean;
  mobileBottomNavEnabled: boolean;
  globeAutoSpinDefault: boolean;
  globeSpinSpeed: number;
  maintenanceEnabled: boolean;
  maintenanceMessage: LocalizedString;
  themeAccentGold: string;
  themeBrandSky: string;
  themeSurfacePaper: string;
  themeInk: string;
}

export interface PageContentOverride {
  route: string;
  kicker?: string;
  heading?: string;
  intro?: string;
  noticeBanner?: string;
}

export interface CustomPageItem {
  id: string;
  slug: string;
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  ctaLabel?: string;
  ctaTo?: string;
  status: WorkflowStatus;
  updatedAt: string;
}

export interface SiteSectionConfig {
  id: string;
  key: SiteSectionKey;
  label: string;
  description: string;
  visible: boolean;
  order: number;
}

export interface AnnouncementBannerConfig {
  enabled: boolean;
  badge: LocalizedString;
  text: LocalizedString;
  linkLabel: LocalizedString;
  linkTo: string;
}

export interface HeroBannerConfig {
  headline: LocalizedString;
  subtitle: LocalizedString;
  primaryCtaLabel: LocalizedString;
  primaryCtaTo: string;
  spotlightTitle: LocalizedString;
  spotlightBody: LocalizedString;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: PortalRole;
  entityType:
    | "country"
    | "latest"
    | "social"
    | "publication"
    | "case_study"
    | "member"
    | "glossary"
    | "signatory"
    | "monitor"
    | "navigation"
    | "sections"
    | "knowledge"
    | "ai"
    | "site_config"
    | "page_content"
    | "custom_page"
    | "declaration"
    | "conference"
    | "history"
    | "social_account"
    | "system";
  entityId?: string;
  action:
    | "create"
    | "update"
    | "delete"
    | "publish"
    | "review"
    | "schedule"
    | "archive"
    | "sync"
    | "import"
    | "reset";
  summary: string;
  diff?: string;
}

export type AiProviderMode =
  | "auto_free"
  | "deepseek"
  | "zhipu_glm"
  | "qwen_dashscope"
  | "siliconflow"
  | "groq"
  | "gemini"
  | "kilo_free"
  | "pollinations_free";

export interface KnowledgeDoc {
  id: string;
  filename: string;
  title: string;
  category: string;
  content: string;
  sizeBytes: number;
  uploadedAt: string;
  uploadedBy: string;
}

export interface AiProviderConfig {
  providerMode: AiProviderMode;
  customModel: string;
  apiKey: string;
  systemPromptOverride: string;
  includeLiveCmsData: boolean;
}

export interface CmsState {
  countries: CountryRecord[];
  latestItems: LatestItem[];
  socialPosts: SocialPost[];
  publications: PublicationItem[];
  caseStudies: CaseStudyItem[];
  members: MemberOrg[];
  glossary: GlossaryEntry[];
  signatories: ParliamentarySignatory[];
  monitorFigures: MonitorFigures;
  topBarLinks: TopBarLink[];
  navigationMenus: NavMenuGroup[];
  siteSections: SiteSectionConfig[];
  announcementBanner: AnnouncementBannerConfig;
  heroConfig: HeroBannerConfig;
  siteConfig: SiteGlobalConfig;
  socialAccounts: SocialAccount[];
  commitmentAreas: CommitmentArea[];
  conferences: ConferenceItem[];
  historyMilestones: HistoryMilestone[];
  pageOverrides: Record<string, PageContentOverride>;
  customPages: CustomPageItem[];
  knowledgeFiles: KnowledgeDoc[];
  aiSettings: AiProviderConfig;
  auditLog: AuditEntry[];
  lastUpdatedAt: string;
}

export interface ToastMessage {
  id: string;
  variant: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
}
