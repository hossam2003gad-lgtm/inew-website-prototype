import { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  KeyRound,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import {
  ALL_CAPABILITIES,
  type PortalCapability,
  type PortalRole,
  type StaffAccount,
} from "../../types/auth";
import type { CaseStudyItem, WorkflowStatus } from "../../types/cms";
import { Tabs, type TabItem } from "../../components/ui/Tabs";
import { PortalHero, RestrictedNotice, RoleBadge, WorkflowBadge } from "./portalShared";

type StaffTab = "directory" | "permissions" | "stories";

const ROLES: PortalRole[] = ["admin", "editor", "researcher", "member"];
const STORY_KINDS: CaseStudyItem["kind"][] = [
  "Survivor Story",
  "Case Study",
  "Field Dispatch",
  "Staff Story",
];

export default function StaffPermissionsPage() {
  const {
    user,
    can,
    staffAccounts,
    rolePermissions,
    upsertStaffAccount,
    deleteStaffAccount,
    toggleStaffStatus,
    impersonateStaff,
    updateRolePermission,
    resetRolePermissions,
  } = useAuth();
  const {
    cmsState,
    upsertCaseStudy,
    transitionCaseStudyStatus,
    deleteCaseStudy,
  } = useCms();
  const { isRtl } = useI18n();
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const canManageStaff = can("manage_staff");
  const canPublishStories = can("publish_content") || can("submit_for_review");

  const [activeTab, setActiveTab] = useState<StaffTab>("directory");

  // Staff form state
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<PortalRole>("editor");
  const [staffOrg, setStaffOrg] = useState("INEW Secretariat");
  const [staffTitle, setStaffTitle] = useState("");
  const [staffBio, setStaffBio] = useState("");

  // Story form state
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [storyTitle, setStoryTitle] = useState("");
  const [storyKind, setStoryKind] = useState<CaseStudyItem["kind"]>("Staff Story");
  const [storyCountry, setStoryCountry] = useState("Palestine");
  const [storySummary, setStorySummary] = useState("");
  const [storyFull, setStoryFull] = useState("");
  const [storyTags, setStoryTags] = useState("Civilian Protection, Community");
  const [storyOrg, setStoryOrg] = useState(user?.organization ?? "INEW Secretariat");
  const [storyStatus, setStoryStatus] = useState<WorkflowStatus>(
    can("publish_content") ? "published" : "in_review"
  );

  const tabs: TabItem[] = [
    {
      id: "directory",
      label: isRtl ? `الموظفون (${staffAccounts.length})` : `Staff Accounts (${staffAccounts.length})`,
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "permissions",
      label: isRtl ? "مصفوفة الصلاحيات" : "Role Permissions Matrix",
      icon: <KeyRound className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
    {
      id: "stories",
      label: isRtl
        ? `القصص والشهادات (${cmsState.caseStudies.length})`
        : `All Stories (${cmsState.caseStudies.length})`,
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      content: null,
    },
  ];

  const resetStaffForm = () => {
    setEditingStaffId(null);
    setStaffName("");
    setStaffEmail("");
    setStaffRole("editor");
    setStaffOrg("INEW Secretariat");
    setStaffTitle("");
    setStaffBio("");
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageStaff || !staffName.trim() || !staffEmail.trim()) return;
    const parts = staffName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : staffName.trim().slice(0, 2).toUpperCase();
    const existing = staffAccounts.find((s) => s.id === editingStaffId);
    const next: StaffAccount = {
      id: editingStaffId ?? `staff-${Date.now()}`,
      name: staffName.trim(),
      email: staffEmail.trim().toLowerCase(),
      role: staffRole,
      organization: staffOrg.trim() || "INEW Secretariat",
      title: staffTitle.trim() || "Team Member",
      status: existing?.status ?? "active",
      avatarInitials: initials,
      bio: staffBio.trim(),
      createdAt: existing?.createdAt ?? new Date().toISOString().slice(0, 10),
      lastActiveAt: new Date().toISOString().slice(0, 10),
    };
    upsertStaffAccount(next);
    pushToast({
      variant: "success",
      title: editingStaffId ? "Staff member updated" : "Staff member added",
      description: `${next.name} (${next.role})`,
    });
    resetStaffForm();
  };

  const startEditStaff = (s: StaffAccount) => {
    setEditingStaffId(s.id);
    setStaffName(s.name);
    setStaffEmail(s.email);
    setStaffRole(s.role);
    setStaffOrg(s.organization);
    setStaffTitle(s.title);
    setStaffBio(s.bio ?? "");
  };

  const resetStoryForm = () => {
    setEditingStoryId(null);
    setStoryTitle("");
    setStoryKind("Staff Story");
    setStoryCountry("Palestine");
    setStorySummary("");
    setStoryFull("");
    setStoryTags("Civilian Protection, Community");
    setStoryOrg(user?.organization ?? "INEW Secretariat");
    setStoryStatus(can("publish_content") ? "published" : "in_review");
  };

  const handleSaveStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPublishStories || !storyTitle.trim() || !storySummary.trim()) return;
    const effectiveStatus: WorkflowStatus = can("publish_content")
      ? storyStatus
      : storyStatus === "published"
      ? "in_review"
      : storyStatus;

    const item: CaseStudyItem = {
      id: editingStoryId ?? `cs-${Date.now()}`,
      title: storyTitle.trim(),
      kind: storyKind,
      country: storyCountry.trim() || "Global",
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      summary: storySummary.trim(),
      fullStory: storyFull.trim() || storySummary.trim(),
      impactAreas: storyTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      sourceOrg: storyOrg.trim() || "INEW Secretariat",
      status: effectiveStatus,
    };
    upsertCaseStudy(item);
    resetStoryForm();
  };

  const startEditStory = (cs: CaseStudyItem) => {
    setEditingStoryId(cs.id);
    setStoryTitle(cs.title);
    setStoryKind(cs.kind);
    setStoryCountry(cs.country);
    setStorySummary(cs.summary);
    setStoryFull(cs.fullStory);
    setStoryTags(cs.impactAreas.join(", "));
    setStoryOrg(cs.sourceOrg);
    setStoryStatus(cs.status);
  };

  const countryNames = useMemo(
    () => cmsState.countries.map((c) => c.name).sort((a, b) => a.localeCompare(b)),
    [cmsState.countries]
  );

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Team RBAC & Human Stories"
        title={isRtl ? "إدارة الموظفين والصلاحيات والقصص" : "Staff, Permissions & Stories"}
        subtitle={
          isRtl
            ? "أضف موظفين، خصص صلاحيات كل دور فورياً، وأنشئ قصص الفريق والناجين المرتبطة بالكرة الأرضية."
            : "Add or manage staff accounts, edit live role capabilities across the platform, and publish staff, survivor & field stories linked to the 3D Globe."
        }
        actions={
          <button
            type="button"
            onClick={() => navigate("/issue")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
          >
            <span>{isRtl ? "عرض القصص على الموقع" : "View Stories Live"}</span>
            <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        }
      />

      <Tabs
        items={tabs}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as StaffTab)}
        ariaLabel="Staff, permissions and stories tabs"
      />

      {/* TAB 1: STAFF DIRECTORY & ACCOUNTS */}
      {activeTab === "directory" && (
        <div className="space-y-5">
          {!canManageStaff && (
            <RestrictedNotice
              requiredRoles="Super Admin"
              message="Adding, suspending, or modifying staff accounts requires Super Admin (manage_staff) capability."
            />
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Staff Form */}
            <form
              onSubmit={handleSaveStaff}
              className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                  <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                    {editingStaffId
                      ? isRtl
                        ? "تعديل بيانات الموظف"
                        : "Edit Staff Member"
                      : isRtl
                      ? "إضافة موظف أو مساهم جديد"
                      : "Add Staff / Team Account"}
                  </h2>
                </div>
                {editingStaffId && (
                  <button
                    type="button"
                    onClick={resetStaffForm}
                    className="text-xs font-bold text-[#0369A1] hover:underline"
                  >
                    New
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!canManageStaff}
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="e.g. Nadia Mansour"
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    disabled={!canManageStaff}
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="nadia@inew.org"
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Assigned Role
                  </label>
                  <select
                    disabled={!canManageStaff}
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as PortalRole)}
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-sm"
                  >
                    <option value="admin">Super Admin</option>
                    <option value="editor">Editorial Lead</option>
                    <option value="researcher">Monitor Researcher</option>
                    <option value="member">Member Org Contributor</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                    Job Title
                  </label>
                  <input
                    type="text"
                    disabled={!canManageStaff}
                    value={staffTitle}
                    onChange={(e) => setStaffTitle(e.target.value)}
                    placeholder="Campaign Coordinator"
                    className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Organisation
                </label>
                <input
                  type="text"
                  disabled={!canManageStaff}
                  value={staffOrg}
                  onChange={(e) => setStaffOrg(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Profile Story / Bio
                </label>
                <textarea
                  rows={2}
                  disabled={!canManageStaff}
                  value={staffBio}
                  onChange={(e) => setStaffBio(e.target.value)}
                  placeholder="Short biography & focus area..."
                  className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>

              <button
                type="submit"
                disabled={!canManageStaff}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingStaffId ? "Update Staff Account" : "Create Staff Account"}</span>
              </button>
            </form>

            {/* Staff Directory List */}
            <div className="lg:col-span-7 space-y-3">
              {staffAccounts.map((s) => (
                <div
                  key={s.id}
                  className={`rounded-2xl border p-4 bg-white shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    s.status === "suspended"
                      ? "border-red-200 bg-red-50/40"
                      : "border-[#1C2124]/12"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1C2124] text-xs font-bold text-[#FFD357]">
                      {s.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#1C2124]">{s.name}</span>
                        <RoleBadge role={s.role} />
                        {s.status === "suspended" && (
                          <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#B91C1C]">
                            Suspended
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[#4B5358]">
                        <bdi dir="ltr">{s.email}</bdi> · {s.title} · {s.organization}
                      </div>
                      {s.bio && (
                        <p className="mt-1 text-xs text-[#2C3236] line-clamp-2">{s.bio}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {canManageStaff && s.status === "active" && (
                      <button
                        type="button"
                        onClick={() => {
                          const ok = impersonateStaff(s.id);
                          if (ok) {
                            pushToast({
                              variant: "info",
                              title: `Switched session to ${ok.name}`,
                              description: `Active permissions: ${ok.role}`,
                            });
                          }
                        }}
                        className="rounded-full border border-[#0369A1]/30 bg-[#E0F2FE]/60 px-3 py-1.5 text-[11px] font-bold text-[#075985] hover:bg-[#E0F2FE]"
                      >
                        Test User
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canManageStaff}
                      onClick={() => startEditStaff(s)}
                      className="rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1.5 text-[11px] font-bold text-[#1C2124] disabled:opacity-40"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={!canManageStaff || s.email === user?.email}
                      onClick={() => toggleStaffStatus(s.id)}
                      title={s.status === "active" ? "Suspend user" : "Reactivate user"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1C2124]/15 bg-white disabled:opacity-35"
                    >
                      {s.status === "active" ? (
                        <UserX className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={!canManageStaff || s.email === user?.email}
                      onClick={() => deleteStaffAccount(s.id)}
                      aria-label={`Delete ${s.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 text-[#B91C1C] hover:bg-red-50 disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ROLE PERMISSIONS MATRIX */}
      {activeTab === "permissions" && (
        <div className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2124]/10 pb-3">
            <div>
              <h2 className="font-editorial text-xl font-bold text-[#1C2124]">
                {isRtl ? "مصفوفة الصلاحيات الحية للأدوار" : "Live Role Permissions Matrix"}
              </h2>
              <p className="text-xs text-[#4B5358]">
                {isRtl
                  ? "أي تغيير هنا ينعكس فوراً على القوائم والأزرار المتاحة لكل دور."
                  : "Toggling any permission immediately updates sidebar visibility and action enforcement for that role."}
              </p>
            </div>
            <button
              type="button"
              disabled={!canManageStaff}
              onClick={() => {
                resetRolePermissions();
                pushToast({ variant: "info", title: "Role permissions restored to defaults" });
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1C2124]/20 bg-[#FAF8F4] px-4 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC] disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#1C2124]/12 text-xs uppercase text-[#4B5358]">
                  <th className="py-3 pe-4 text-start">Capability</th>
                  {ROLES.map((r) => (
                    <th key={r} className="px-3 py-3 text-center">
                      <RoleBadge role={r} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C2124]/10">
                {ALL_CAPABILITIES.map((cap) => (
                  <tr key={cap.key} className="hover:bg-[#FAF8F4]">
                    <td className="py-3 pe-4">
                      <div className="font-bold text-xs text-[#1C2124]">{cap.label}</div>
                      <div className="text-[11px] text-[#4B5358]">{cap.description}</div>
                    </td>
                    {ROLES.map((r) => {
                      const checked = (rolePermissions[r] ?? []).includes(cap.key);
                      const lockedAdminCore =
                        r === "admin" &&
                        (cap.key === "view_portal" || cap.key === "manage_staff");
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          <button
                            type="button"
                            disabled={!canManageStaff || lockedAdminCore}
                            aria-pressed={checked}
                            aria-label={`${r}: ${cap.label}`}
                            onClick={() =>
                              updateRolePermission(r, cap.key as PortalCapability, !checked)
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                              checked
                                ? "border-[#15803D] bg-[#15803D] text-white"
                                : "border-[#1C2124]/20 bg-white text-transparent hover:border-[#1C2124]"
                            } disabled:opacity-50`}
                          >
                            <Check className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: STORIES & CASE STUDIES STUDIO (SURVIVOR + STAFF + FIELD + CASE) */}
      {activeTab === "stories" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveStory}
            className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  {editingStoryId ? "Edit Story" : "Create New Story (Staff / Survivor / Field)"}
                </h2>
              </div>
              {editingStoryId && (
                <button
                  type="button"
                  onClick={resetStoryForm}
                  className="text-xs font-bold text-[#0369A1] hover:underline"
                >
                  New Story
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Story Title *
              </label>
              <input
                type="text"
                required
                disabled={!canPublishStories}
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                placeholder="e.g. Protecting Emergency Crews in Urban Areas"
                className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Story Category
                </label>
                <select
                  value={storyKind}
                  onChange={(e) => setStoryKind(e.target.value as CaseStudyItem["kind"])}
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-sm"
                >
                  {STORY_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Linked Globe Country
                </label>
                <select
                  value={storyCountry}
                  onChange={(e) => setStoryCountry(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-sm"
                >
                  <option value="Global">Global</option>
                  {countryNames.map((cn) => (
                    <option key={cn} value={cn}>
                      {cn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Card Summary (appears on 3D Globe popup card) *
              </label>
              <textarea
                rows={2}
                required
                value={storySummary}
                onChange={(e) => setStorySummary(e.target.value)}
                className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Full Story Narrative (non-graphic ethical framing)
              </label>
              <textarea
                rows={3}
                value={storyFull}
                onChange={(e) => setStoryFull(e.target.value)}
                className="w-full rounded-xl border border-[#1C2124]/20 p-3 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Author / Team Org
                </label>
                <input
                  type="text"
                  value={storyOrg}
                  onChange={(e) => setStoryOrg(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                  Publishing Status
                </label>
                <select
                  value={storyStatus}
                  onChange={(e) => setStoryStatus(e.target.value as WorkflowStatus)}
                  className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-1.5 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="in_review">In Review</option>
                  {can("publish_content") && <option value="published">Published Live</option>}
                  {can("publish_content") && <option value="archived">Archived</option>}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#4B5358]">
                Impact Tags (comma-separated)
              </label>
              <input
                type="text"
                value={storyTags}
                onChange={(e) => setStoryTags(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#1C2124]/20 px-3 py-1.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!canPublishStories}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{editingStoryId ? "Update Story" : "Save Story Live"}</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {cmsState.caseStudies.map((cs) => (
              <article
                key={cs.id}
                className="rounded-2xl border border-[#1C2124]/12 bg-white p-4 shadow-2xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <WorkflowBadge status={cs.status} />
                    <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-2.5 py-0.5 text-[11px] font-bold text-[#1C2124]">
                      {cs.kind} · {cs.country}
                    </span>
                  </div>
                  <span className="text-xs text-[#4B5358]">{cs.date}</span>
                </div>

                <h3 className="font-editorial text-lg font-bold text-[#1C2124]">{cs.title}</h3>
                <p className="text-xs text-[#2C3236] leading-relaxed">{cs.summary}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1C2124]/10">
                  <span className="text-[11px] font-semibold text-[#4B5358]">{cs.sourceOrg}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {can("publish_content") && cs.status !== "published" && (
                      <button
                        type="button"
                        onClick={() => transitionCaseStudyStatus(cs.id, "published")}
                        className="rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-bold text-white"
                      >
                        Publish Live
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startEditStory(cs)}
                      className="rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1 text-[11px] font-bold text-[#1C2124]"
                    >
                      Edit
                    </button>
                    {can("publish_content") && (
                      <button
                        type="button"
                        onClick={() => deleteCaseStudy(cs.id)}
                        aria-label={`Delete ${cs.title}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 text-[#B91C1C] hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
