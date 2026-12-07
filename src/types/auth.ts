export type PortalRole = "admin" | "editor" | "researcher" | "member";

export type PortalCapability =
  | "view_portal"
  | "manage_menus"
  | "manage_sections"
  | "publish_content"
  | "submit_for_review"
  | "edit_endorsements"
  | "sync_monitor"
  | "manage_members"
  | "manage_glossary"
  | "manage_signatories"
  | "manage_staff"
  | "view_analytics"
  | "view_audit"
  | "export_import"
  | "reset_demo";

export const ALL_CAPABILITIES: Array<{
  key: PortalCapability;
  label: string;
  description: string;
}> = [
  { key: "view_portal", label: "Access Control Portal", description: "Open staff dashboard workspace" },
  { key: "manage_menus", label: "Navigation & Menus", description: "Edit header dropdowns & utility bar" },
  { key: "manage_sections", label: "Site Sections & AI", description: "Toggle homepage blocks, hero & AI docs" },
  { key: "publish_content", label: "Approve & Publish Live", description: "Publish news, social, pubs & stories" },
  { key: "submit_for_review", label: "Submit Drafts", description: "Create drafts and submit for review" },
  { key: "edit_endorsements", label: "Edit 194-State Globe", description: "Update country endorsements & CSV import" },
  { key: "sync_monitor", label: "Sync EWM KPIs", description: "Sync or override Monitor figures" },
  { key: "manage_members", label: "Manage Members", description: "Edit 58 NGO directory & Steering list" },
  { key: "manage_glossary", label: "Manage Glossary", description: "Edit hover glossary definitions" },
  { key: "manage_signatories", label: "Parliamentary Appeal", description: "Manage MP signatories list" },
  { key: "manage_staff", label: "Staff & Permissions", description: "Add staff & edit role permissions matrix" },
  { key: "view_analytics", label: "Visitor Analytics", description: "View cookie-gated telemetry & heatmaps" },
  { key: "view_audit", label: "Audit Trail", description: "Inspect immutable CMS activity log" },
  { key: "export_import", label: "Export / Import JSON", description: "Article 36 snapshot portability" },
  { key: "reset_demo", label: "Reset Demo Sandbox", description: "Restore initial seed state" },
];

export const ROLE_CAPABILITIES: Record<PortalRole, PortalCapability[]> = {
  admin: [
    "view_portal",
    "manage_menus",
    "manage_sections",
    "publish_content",
    "submit_for_review",
    "edit_endorsements",
    "sync_monitor",
    "manage_members",
    "manage_glossary",
    "manage_signatories",
    "manage_staff",
    "view_analytics",
    "view_audit",
    "export_import",
    "reset_demo",
  ],
  editor: [
    "view_portal",
    "manage_sections",
    "publish_content",
    "submit_for_review",
    "manage_members",
    "manage_glossary",
    "manage_signatories",
    "view_analytics",
  ],
  researcher: [
    "view_portal",
    "submit_for_review",
    "edit_endorsements",
    "sync_monitor",
    "manage_members",
    "manage_glossary",
    "view_analytics",
    "view_audit",
    "export_import",
  ],
  member: [
    "view_portal",
    "submit_for_review",
  ],
};

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  role: PortalRole;
  organization: string;
  avatarInitials: string;
  title?: string;
}

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: PortalRole;
  organization: string;
  title: string;
  status: "active" | "suspended";
  avatarInitials: string;
  bio?: string;
  customCapabilities?: PortalCapability[];
  revokedCapabilities?: PortalCapability[];
  createdAt: string;
  lastActiveAt: string;
}

export interface DemoAccountPreset {
  role: PortalRole;
  label: string;
  shortTitle: string;
  description: string;
  email: string;
  passwordHint: string;
  organization: string;
  name: string;
  badgeColor: "amber" | "sky" | "emerald" | "slate";
}

export const DEMO_ACCOUNT_PRESETS: DemoAccountPreset[] = [
  {
    role: "admin",
    label: "Super Admin",
    shortTitle: "Full Platform Control",
    description: "Full site, dropdown menu builder, staff & RBAC permissions, visitor analytics, publishing & reset.",
    email: "admin@inew.org",
    passwordHint: "inew-admin-2026",
    organization: "INEW Secretariat / Article 36",
    name: "Júlia Codina (Admin)",
    badgeColor: "amber",
  },
  {
    role: "editor",
    label: "Editorial Lead",
    shortTitle: "Publishing & Campaigns",
    description: "Publishing Studio (approve/schedule/publish news, social, publications, stories), sections & analytics.",
    email: "editor@inew.org",
    passwordHint: "inew-editor-2026",
    organization: "INEW Communications Team",
    name: "Kaya Nadesan (Editorial)",
    badgeColor: "sky",
  },
  {
    role: "researcher",
    label: "Monitor Researcher",
    shortTitle: "Data & Endorsements",
    description: "194-state Endorsements Map editor, Explosive Weapons Monitor KPI sync, publications, analytics & audit.",
    email: "monitor@inew.org",
    passwordHint: "ewm-research-2026",
    organization: "Explosive Weapons Monitor",
    name: "Katherine Young (Monitor)",
    badgeColor: "emerald",
  },
  {
    role: "member",
    label: "Member Org Contributor",
    shortTitle: "Draft & Submit for Review",
    description: "Submit draft updates, events & stories to the review queue; cannot publish directly or mutate state data.",
    email: "member@paxforpeace.nl",
    passwordHint: "member-draft-2026",
    organization: "PAX (Steering Committee Member)",
    name: "PAX Contributor",
    badgeColor: "slate",
  },
];

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "staff-1",
    name: "Júlia Codina Sariols",
    email: "admin@inew.org",
    role: "admin",
    organization: "INEW Secretariat / Article 36",
    title: "Global Lead & Network Coordinator",
    status: "active",
    avatarInitials: "JC",
    bio: "Coordinates global advocacy across 58 member organisations and oversees Political Declaration implementation.",
    createdAt: "2024-01-15",
    lastActiveAt: "2026-12-07",
  },
  {
    id: "staff-2",
    name: "Kaya Nadesan",
    email: "editor@inew.org",
    role: "editor",
    organization: "INEW Communications Team",
    title: "Editorial & Field Stories Lead",
    status: "active",
    avatarInitials: "KN",
    bio: "Leads survivor documentation, policy briefs, and multilingual editorial publishing across 7 languages.",
    createdAt: "2024-03-10",
    lastActiveAt: "2026-12-07",
  },
  {
    id: "staff-3",
    name: "Katherine Young",
    email: "monitor@inew.org",
    role: "researcher",
    organization: "Explosive Weapons Monitor",
    title: "Senior Monitor Researcher",
    status: "active",
    avatarInitials: "KY",
    bio: "Tracks global explosive violence with ACLED & Insecurity Insight and maintains state implementation profiles.",
    createdAt: "2024-05-01",
    lastActiveAt: "2026-12-06",
  },
  {
    id: "staff-4",
    name: "Roos Boer",
    email: "member@paxforpeace.nl",
    role: "member",
    organization: "PAX (Steering Committee)",
    title: "Civilian Protection Advisor",
    status: "active",
    avatarInitials: "RB",
    bio: "Contributes urban civilian harm research and field dispatches ahead of international EWIPA review conferences.",
    createdAt: "2024-06-20",
    lastActiveAt: "2026-12-05",
  },
  {
    id: "staff-5",
    name: "Laura Boillot",
    email: "laura@article36.org",
    role: "editor",
    organization: "Article 36",
    title: "Policy & Implementation Coordinator",
    status: "active",
    avatarInitials: "LB",
    bio: "Supports military policy guidance and parliamentary advocacy tools across endorsing states.",
    createdAt: "2024-02-01",
    lastActiveAt: "2026-12-04",
  },
  {
    id: "staff-6",
    name: "Cesar Jaramillo",
    email: "cesar@ploughshares.ca",
    role: "member",
    organization: "Project Ploughshares",
    title: "Partner Representative",
    status: "active",
    avatarInitials: "CJ",
    bio: "Delivers civil society statements at UN First Committee and EWIPA follow-up conferences.",
    createdAt: "2024-08-12",
    lastActiveAt: "2026-11-30",
  },
];
