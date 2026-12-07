import type { CustomPageItem, SiteGlobalConfig } from "../types/cms";

export const DEFAULT_SITE_CONFIG: SiteGlobalConfig = {
  siteTitle: {
    en: "INEW",
    ar: "INEW — الشبكة الدولية للأسلحة المتفجرة",
  },
  tagline: {
    en: "International Network on Explosive Weapons",
    ar: "الشبكة الدولية حول الأسلحة المتفجرة",
  },
  contactEmail: "info@inew.org",
  podcastUrl: "https://podcast.inew.org",
  newsletterArchiveUrl:
    "https://us2.campaign-archive.com/home/?u=3204c6af94488f67288230fd2&id=5d2ad7ad41",
  headerCtaLabel: {
    en: "Join INEW",
    ar: "انضم إلى INEW",
  },
  headerCtaTo: "/take-action/join",
  footerHostedBy: {
    en: "The INEW Secretariat is hosted by Article 36 (UK Charity No. 1143069 · UK Company No. 07703417).",
    ar: "تستضيف منظمة Article 36 الأمانة العامة لشبكة INEW (المملكة المتحدة).",
  },
  footerCopyright: {
    en: "© International Network on Explosive Weapons (INEW) · Civil Society Secretariat",
    ar: "© الشبكة الدولية حول الأسلحة المتفجرة (INEW) · الأمانة العامة للمجتمع المدني",
  },
  chatbotEnabled: true,
  newsletterBarEnabled: true,
  cookieBannerEnabled: true,
  mobileBottomNavEnabled: true,
  globeAutoSpinDefault: true,
  globeSpinSpeed: 0.28,
  maintenanceEnabled: false,
  maintenanceMessage: {
    en: "UN First Review Conference updates are being synchronised across live datasets.",
    ar: "جاري مزامنة تحديثات مؤتمر المراجعة الأول مع قواعد البيانات الحية.",
  },
  themeAccentGold: "#FFD357",
  themeBrandSky: "#0369A1",
  themeSurfacePaper: "#FAF8F4",
  themeInk: "#1C2124",
};

export interface ControllableRouteMeta {
  route: string;
  label: string;
  description: string;
}

export const CONTROLLABLE_PUBLIC_ROUTES: ControllableRouteMeta[] = [
  {
    route: "/issue",
    label: "The Issue (/issue)",
    description: "Urban bombing impact, city reverberating harm explainer, stories, FAQ & glossary",
  },
  {
    route: "/declaration",
    label: "Political Declaration (/declaration)",
    description: "Dublin Political Declaration full text, 6 commitment areas & conferences",
  },
  {
    route: "/monitor",
    label: "Explosive Weapons Monitor (/monitor)",
    description: "Q2 2026 verified casualty datasets, infrastructure harm & research hub",
  },
  {
    route: "/publications",
    label: "Publications (/publications)",
    description: "Filterable library of briefings, Fragments articles, submissions & reports",
  },
  {
    route: "/about",
    label: "About INEW & Members (/about)",
    description: "Secretariat governance, network timeline & 58 global member organisations",
  },
  {
    route: "/take-action",
    label: "Take Action (/take-action)",
    description: "Parliamentarian appeal, campaign materials, join INEW & media contacts",
  },
  {
    route: "/resources",
    label: "Resources Directory (/resources)",
    description: "Audience-tailored shortcuts for campaigners, researchers & journalists",
  },
  {
    route: "/latest",
    label: "Latest News & Social (/latest)",
    description: "INEW updates feed paired with official X, Bluesky & LinkedIn channels",
  },
  {
    route: "/map",
    label: "Global Endorsements Globe (/map)",
    description: "Full-screen 3D interactive Globe, 2D map, table & bulk data updater",
  },
];

export const DEFAULT_CUSTOM_PAGES: CustomPageItem[] = [
  {
    id: "custom-review-conf-2026",
    slug: "review-conference-2026",
    kicker: "Geneva · First Review Conference",
    title: "2026 First Review Conference Briefing Hub",
    subtitle:
      "Civil society preparations, state implementation benchmarks, and joint INEW side-event schedule.",
    body: [
      "States that endorsed the Political Declaration in Dublin (2022) and convened in Oslo (2024) are preparing for the First Review Conference to evaluate progress protecting civilians in populated areas.",
      "Priorities highlighted by INEW member organisations include: establishing systematic military policy limits against wide-area explosive weapons in cities, institutionalising victim assistance focal points, and sharing disaggregate civilian harm data.",
      "Accredited NGOs and parliamentary representatives can submit written briefings via the Secretariat at info@inew.org.",
    ].join("\n\n"),
    ctaLabel: "Read Declaration Commitments",
    ctaTo: "/declaration",
    status: "published",
    updatedAt: "2026-12-01",
  },
];
