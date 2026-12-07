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
  | "view_audit"
  | "export_import"
  | "reset_demo";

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
  ],
  researcher: [
    "view_portal",
    "submit_for_review",
    "edit_endorsements",
    "sync_monitor",
    "manage_members",
    "manage_glossary",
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
    description: "Full site, dropdown menu builder, publishing approval, endorsements, Monitor sync, audit & reset.",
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
    description: "Publishing Studio (approve/schedule/publish news, social, publications, case studies), sections & glossary.",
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
    description: "193-state Endorsements Map editor, Explosive Weapons Monitor KPI sync, publications drafts, glossary & audit.",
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
    description: "Submit draft updates, events & case studies to the review queue; cannot publish directly or mutate state data.",
    email: "member@paxforpeace.nl",
    passwordHint: "member-draft-2026",
    organization: "PAX (Steering Committee Member)",
    name: "PAX Contributor",
    badgeColor: "slate",
  },
];
