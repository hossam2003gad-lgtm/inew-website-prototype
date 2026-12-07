import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
  Globe2,
  Layers,
  Navigation,
  ShieldCheck,
  SlidersHorizontal,
  UserCog,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { KpiCard } from "../../components/ui/KpiCard";
import { formatDateTime } from "../../utils/date";
import { PortalHero, RoleBadge, WorkflowBadge } from "./portalShared";

export default function PortalOverviewPage() {
  const { user, can } = useAuth();
  const {
    cmsState,
    endorsedCountriesCount,
    totalStatesCount,
    endorsedStatesPct,
    endorsedPopulationPct,
    publishedLatest,
    publishedSocialPosts,
    publishedPublications,
    publishedCaseStudies,
    pendingReviewCount,
    pendingReviewItems,
    transitionLatestStatus,
    transitionSocialStatus,
    transitionPublicationStatus,
    transitionCaseStudyStatus,
  } = useCms();
  const { locale, pack } = useI18n();
  const { navigate } = useRouter();

  const totalPublishedCount =
    publishedLatest.length +
    publishedSocialPosts.length +
    publishedPublications.length +
    publishedCaseStudies.length;

  const activeNavGroupsCount = cmsState.navigationMenus.filter((g) => g.visible).length;
  const activeNavItemsCount = cmsState.navigationMenus
    .filter((g) => g.visible)
    .reduce((acc, g) => acc + g.children.filter((c) => c.visible).length, 0);

  const handleQuickApprove = (item: (typeof pendingReviewItems)[number]) => {
    if (item.entityType === "latest") transitionLatestStatus(item.id, "published");
    else if (item.entityType === "social") transitionSocialStatus(item.id, "published");
    else if (item.entityType === "publication") transitionPublicationStatus(item.id, "published");
    else transitionCaseStudyStatus(item.id, "published");
  };

  const quickActions = [
    {
      title: "Full Site Control Studio",
      desc: "Master controls for brand identity, theme palette, feature switches, all public pages, Declaration areas, socials & custom /p/:slug pages.",
      path: "/portal/site-control",
      icon: SlidersHorizontal,
      allowed: can("manage_sections"),
    },
    {
      title: pack.portal.navStudio,
      desc: "Draft, review, schedule, or publish news, social updates, reports & survivor stories.",
      path: "/portal/studio",
      icon: FileEdit,
      allowed: can("submit_for_review") || can("publish_content"),
    },
    {
      title: pack.portal.navMenus,
      desc: "Add, rename, reorder & toggle live Public Header dropdown menus and top bar links.",
      path: "/portal/menus",
      icon: Navigation,
      allowed: can("manage_menus"),
    },
    {
      title: pack.portal.navSections,
      desc: "Reorder homepage sections, toggle announcement strip & edit hero/spotlight copy.",
      path: "/portal/sections",
      icon: Layers,
      allowed: can("manage_sections"),
    },
    {
      title: pack.portal.navEndorsements,
      desc: "Update 193-state endorsement positions & sync Explosive Weapons Monitor KPIs.",
      path: "/portal/endorsements",
      icon: Globe2,
      allowed: can("edit_endorsements") || can("sync_monitor"),
    },
    {
      title: pack.portal.navMembers,
      desc: "Manage 58 INEW Member Organisations, Glossary definitions & Appeal signatories.",
      path: "/portal/members",
      icon: Users,
      allowed: can("manage_members") || can("manage_glossary") || can("manage_signatories"),
    },
    {
      title: "Staff, Roles & Stories",
      desc: "Create staff accounts, configure the 4-role RBAC permission matrix & publish staff/survivor stories.",
      path: "/portal/staff",
      icon: UserCog,
      allowed: can("manage_staff") || can("publish_content") || can("submit_for_review"),
    },
    {
      title: "Visitor Cookie Analytics",
      desc: "Inspect first-party consent cookies, live routes, scroll depth, dwell time & Globe click telemetry.",
      path: "/portal/analytics",
      icon: BarChart3,
      allowed: can("view_analytics"),
    },
    {
      title: pack.portal.navAudit,
      desc: "Filter audit trail, export Article 36 portable JSON snapshot, or reset demo state.",
      path: "/portal/audit",
      icon: ShieldCheck,
      allowed: can("view_audit") || can("export_import") || can("reset_demo"),
    },
  ];

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow={pack.portal.gatewayBadge}
        badge={user ? <RoleBadge role={user.role} /> : undefined}
        title={`Welcome, ${user?.name ?? "INEW Staff"}`}
        subtitle={`${user?.organization ?? "INEW Secretariat"} · Real RBAC-enforced control dashboard. Live edits propagate immediately to the public website.`}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate("/portal/studio")}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A] transition-colors"
            >
              <FileEdit className="h-4 w-4" aria-hidden="true" />
              <span>Open Publishing Studio</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition-colors"
            >
              <span>{pack.portal.viewPublicSite}</span>
              <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </>
        }
      />

      {/* 4 Interactive KPI Stat Cards */}
      <section aria-label="Portal summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Endorsing States"
          value={`${endorsedCountriesCount} / ${totalStatesCount}`}
          badge={`${endorsedStatesPct}%`}
          sublabel={`${endorsedPopulationPct}% of world population covered`}
          accent="sky"
          icon={<Globe2 className="h-5 w-5" aria-hidden="true" />}
          onClick={() => navigate(can("edit_endorsements") ? "/portal/endorsements" : "/map")}
        />
        <KpiCard
          label="Published Content"
          value={totalPublishedCount}
          badge={`${cmsState.members.length} members`}
          sublabel={`${publishedLatest.length} news · ${publishedPublications.length} pubs · ${publishedSocialPosts.length} social`}
          accent="emerald"
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          onClick={() => navigate("/portal/studio")}
        />
        <KpiCard
          label="Pending Review Queue"
          value={pendingReviewCount}
          badge={pendingReviewCount > 0 ? "Action needed" : "Clear"}
          sublabel="Draft submissions awaiting editorial sign-off"
          accent="yellow"
          icon={<Clock className="h-5 w-5" aria-hidden="true" />}
          onClick={() => navigate("/portal/studio")}
        />
        <KpiCard
          label="Active Nav Menus"
          value={`${activeNavGroupsCount} (${activeNavItemsCount})`}
          badge={`${cmsState.siteSections.filter((s) => s.visible).length} sections`}
          sublabel="Live header dropdown groups & child links"
          accent="sky"
          icon={<Navigation className="h-5 w-5" aria-hidden="true" />}
          onClick={() => navigate(can("manage_menus") ? "/portal/menus" : "/portal/sections")}
        />
      </section>

      {/* Pending Review Queue + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Pending Review Queue
              </h2>
              <p className="text-xs text-[#4B5358]">
                Member &amp; researcher submissions awaiting Editorial Lead or Admin approval.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/portal/studio")}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {pendingReviewItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1C2124]/15 bg-[#FAF8F4] p-6 text-center text-sm text-[#4B5358]">
                All submissions have been reviewed. Create a draft in Publishing Studio to test the 4-stage pipeline.
              </div>
            ) : (
              pendingReviewItems.map((item) => (
                <div
                  key={`${item.entityType}-${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1C2124]/10 bg-[#FAF8F4] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <WorkflowBadge status="in_review" />
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold uppercase text-[#4B5358] border border-[#1C2124]/10">
                        {item.entityType}
                      </span>
                      <span className="text-xs text-[#4B5358]">{item.date}</span>
                    </div>
                    <div className="mt-1 font-bold text-sm text-[#1C2124] truncate">
                      {item.title}
                    </div>
                    {item.author && (
                      <div className="text-xs text-[#4B5358]">Submitted by {item.author}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate("/portal/studio")}
                      className="min-h-[38px] rounded-xl border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                    >
                      Inspect
                    </button>
                    {can("publish_content") && (
                      <button
                        type="button"
                        onClick={() => handleQuickApprove(item)}
                        className="min-h-[38px] rounded-xl bg-[#15803D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#166534]"
                      >
                        Approve &amp; Publish
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quick Actions Matrix (Role-Aware) */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs">
          <div className="border-b border-[#1C2124]/10 pb-3">
            <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
              Role Capabilities &amp; Workspaces
            </h2>
            <p className="text-xs text-[#4B5358]">
              Available modules for <strong className="text-[#1C2124]">{user?.role}</strong> role.
            </p>
          </div>
          <div className="mt-4 space-y-2.5">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.path}
                  type="button"
                  disabled={!qa.allowed}
                  onClick={() => qa.allowed && navigate(qa.path)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-start transition-colors ${
                    qa.allowed
                      ? "border-[#1C2124]/12 bg-[#FAF8F4] hover:border-[#1C2124]/35 hover:bg-[#FFF6DC]"
                      : "border-[#1C2124]/8 bg-[#F9FAFB] opacity-55 cursor-not-allowed"
                  }`}
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1C2124] text-[#FFD357]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#1C2124]">{qa.title}</span>
                      {!qa.allowed && (
                        <span className="rounded-full bg-[#1C2124]/10 px-2 py-0.5 text-[10px] font-bold text-[#4B5358]">
                          Restricted
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#4B5358] leading-snug">{qa.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Audit Trail */}
      <section className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
              Recent Audit Trail
            </h2>
          </div>
          {can("view_audit") && (
            <button
              type="button"
              onClick={() => navigate("/portal/audit")}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-3 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              <span>Full Audit &amp; Portability</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-3 divide-y divide-[#1C2124]/8">
          {cmsState.auditLog.slice(0, 8).map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <RoleBadge role={entry.actorRole} />
                <span className="rounded-md bg-[#FAF8F4] border border-[#1C2124]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0369A1]">
                  {entry.entityType}:{entry.action}
                </span>
                <span className="font-semibold text-[#1C2124] truncate">{entry.summary}</span>
              </div>
              <div className="text-[11px] text-[#4B5358] tabular-nums">
                {entry.actorName} · {formatDateTime(entry.timestamp, locale)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
