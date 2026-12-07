import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileEdit,
  Globe,
  Globe2,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Navigation,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { useToast } from "../../context/ToastContext";
import { Drawer } from "../ui/Drawer";
import type { PortalCapability, PortalRole } from "../../types/auth";
import { formatDateTime } from "../../utils/date";
import { InewStarburstLogo, RoleBadge } from "../../pages/portal/portalShared";

const SIDEBAR_GROUPS_KEY = "inew_portal_sidebar_groups_v1";

export type PortalSectionId =
  | "overview"
  | "site-control"
  | "menus"
  | "sections"
  | "studio"
  | "endorsements"
  | "members"
  | "staff"
  | "analytics"
  | "audit";

interface NavItemDef {
  id: PortalSectionId;
  path: string;
  labelKey?:
    | "navOverview"
    | "navMenus"
    | "navSections"
    | "navStudio"
    | "navEndorsements"
    | "navMembers"
    | "navAudit";
  customLabel?: { en: string; ar: string };
  icon: typeof LayoutDashboard;
  capabilities: PortalCapability[];
  badge?: number;
}

interface NavGroupDef {
  id: "workspace" | "editorial" | "data" | "governance";
  labelKey: "groupWorkspace" | "groupEditorial" | "groupData" | "groupGovernance";
  items: NavItemDef[];
}

export function PortalLayout({
  activeSection,
  children,
}: {
  activeSection: PortalSectionId;
  children: ReactNode;
}) {
  const { user, isAuthenticated, demoPresets, switchRole, logout, can } = useAuth();
  const { pendingReviewCount, pendingReviewItems, cmsState } = useCms();
  const { locale, setLocale, localesMeta, pack, isRtl } = useI18n();
  const { navigate } = useRouter();
  const { pushToast } = useToast();

  const mainRef = useRef<HTMLElement | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const roleMenuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(SIDEBAR_GROUPS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Redirect unauthenticated visitors cleanly to /portal/login
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/portal/login", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Reset independent scroll container on section change
  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "auto" });
    setMobileOpen(false);
  }, [activeSection]);

  // Close popovers on outside mousedown or Escape
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) setRoleMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (langRef.current && !langRef.current.contains(target)) setLangOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setRoleMenuOpen(false);
        setNotifOpen(false);
        setLangOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const navGroups = useMemo<NavGroupDef[]>(() => {
    const allGroups: NavGroupDef[] = [
      {
        id: "workspace",
        labelKey: "groupWorkspace",
        items: [
          {
            id: "overview",
            path: "/portal",
            labelKey: "navOverview",
            icon: LayoutDashboard,
            capabilities: ["view_portal"],
          },
          {
            id: "site-control",
            path: "/portal/site-control",
            customLabel: {
              en: "Full Site Control",
              ar: "التحكم الشامل بالموقع",
            },
            icon: SlidersHorizontal,
            capabilities: ["manage_sections"],
          },
        ],
      },
      {
        id: "editorial",
        labelKey: "groupEditorial",
        items: [
          {
            id: "studio",
            path: "/portal/studio",
            labelKey: "navStudio",
            icon: FileEdit,
            capabilities: ["submit_for_review", "publish_content"],
            badge: pendingReviewCount > 0 ? pendingReviewCount : undefined,
          },
          {
            id: "menus",
            path: "/portal/menus",
            labelKey: "navMenus",
            icon: Navigation,
            capabilities: ["manage_menus"],
          },
          {
            id: "sections",
            path: "/portal/sections",
            labelKey: "navSections",
            icon: Layers,
            capabilities: ["manage_sections"],
          },
        ],
      },
      {
        id: "data",
        labelKey: "groupData",
        items: [
          {
            id: "endorsements",
            path: "/portal/endorsements",
            labelKey: "navEndorsements",
            icon: Globe2,
            capabilities: ["edit_endorsements", "sync_monitor"],
          },
          {
            id: "members",
            path: "/portal/members",
            labelKey: "navMembers",
            icon: Users,
            capabilities: ["manage_members", "manage_glossary", "manage_signatories"],
          },
        ],
      },
      {
        id: "governance",
        labelKey: "groupGovernance",
        items: [
          {
            id: "staff",
            path: "/portal/staff",
            customLabel: {
              en: "Staff, Roles & Stories",
              ar: "الموظفون والصلاحيات والقصص",
            },
            icon: UserCog,
            capabilities: ["manage_staff", "publish_content", "submit_for_review"],
          },
          {
            id: "analytics",
            path: "/portal/analytics",
            customLabel: {
              en: "Visitor Cookie Analytics",
              ar: "تحليلات الزوار والكوكيز",
            },
            icon: BarChart3,
            capabilities: ["view_analytics"],
          },
          {
            id: "audit",
            path: "/portal/audit",
            labelKey: "navAudit",
            icon: ShieldCheck,
            capabilities: ["view_audit", "export_import", "reset_demo"],
          },
        ],
      },
    ];

    return allGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => item.capabilities.some((cap) => can(cap))),
      }))
      .filter((g) => g.items.length > 0);
  }, [can, pendingReviewCount]);

  // Auto-expand the group containing the active section
  useEffect(() => {
    const ownerGroup = navGroups.find((g) => g.items.some((i) => i.id === activeSection));
    if (ownerGroup && collapsedGroups[ownerGroup.id]) {
      setCollapsedGroups((prev) => {
        const next = { ...prev, [ownerGroup.id]: false };
        try {
          window.localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [activeSection, navGroups, collapsedGroups]);

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = { ...prev, [groupId]: !prev[groupId] };
      try {
        window.localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  if (!user) {
    return null;
  }

  const resolveNavLabel = (item: NavItemDef) => {
    if (item.customLabel) return isRtl ? item.customLabel.ar : item.customLabel.en;
    return item.labelKey ? pack.portal[item.labelKey] : item.id;
  };

  const activeItemLabel = (() => {
    for (const g of navGroups) {
      const found = g.items.find((i) => i.id === activeSection);
      if (found) return resolveNavLabel(found);
    }
    const fallbackMap: Record<PortalSectionId, string> = {
      overview: pack.portal.navOverview,
      "site-control": isRtl ? "التحكم الشامل بالموقع" : "Full Site Control",
      menus: pack.portal.navMenus,
      sections: pack.portal.navSections,
      studio: pack.portal.navStudio,
      endorsements: pack.portal.navEndorsements,
      members: pack.portal.navMembers,
      staff: isRtl ? "الموظفون والصلاحيات والقصص" : "Staff, Roles & Stories",
      analytics: isRtl ? "تحليلات الزوار والكوكيز" : "Visitor Cookie Analytics",
      audit: pack.portal.navAudit,
    };
    return fallbackMap[activeSection];
  })();

  const currentLocaleMeta = localesMeta.find((l) => l.code === locale) ?? localesMeta[0];

  const handleRoleSwitch = (nextRole: PortalRole) => {
    const nextUser = switchRole(nextRole);
    setRoleMenuOpen(false);
    pushToast({
      variant: "info",
      title: `Switched role to ${nextUser.name}`,
      description: `Permissions updated live (${nextUser.role}).`,
    });
  };

  const handleSignOut = () => {
    logout();
    pushToast({ variant: "info", title: "Signed out of Control Portal" });
    navigate("/portal/login");
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#14181B] px-4">
        <button
          type="button"
          onClick={() => navigate("/portal")}
          className="flex items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-[#FFD357]"
        >
          <InewStarburstLogo size={32} />
          <div className="min-w-0">
            <div className="font-editorial text-base font-bold leading-tight text-white">
              INEW Portal
            </div>
            <div className="text-[11px] font-semibold text-[#FFD357]">
              Control &amp; CMS Suite
            </div>
          </div>
        </button>
      </div>

      {/* Role-Filtered Collapsible Accordion Navigation */}
      <nav
        aria-label="Portal navigation"
        className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-4"
      >
        {navGroups.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.id]);
          const groupPanelId = `sidebar-group-${group.id}`;
          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                aria-expanded={!isCollapsed}
                aria-controls={groupPanelId}
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#FAF8F4]/65 hover:bg-white/5 hover:text-white transition-colors"
              >
                <span>{pack.portal[group.labelKey]}</span>
                <span className="flex items-center gap-1.5">
                  {isCollapsed && (
                    <span className="rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#FFD357]">
                      {group.items.length}
                    </span>
                  )}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isCollapsed ? "-rotate-90 rtl:rotate-90" : ""
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {!isCollapsed && (
                <ul id={groupPanelId} className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => navigate(item.path)}
                          aria-current={active ? "page" : undefined}
                          className={`relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-start text-sm font-semibold transition-colors ${
                            active
                              ? "bg-white/12 text-white ring-1 ring-inset ring-white/15"
                              : "text-[#FAF8F4]/80 hover:bg-white/8 hover:text-white"
                          }`}
                        >
                          {active && (
                            <span
                              className="absolute inset-y-2 start-1 w-1 rounded-full bg-[#FFD357] shadow-[0_0_8px_rgba(255,211,87,0.7)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="flex items-center gap-2.5 ps-1.5 truncate">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? "text-[#FFD357]" : "text-[#FAF8F4]/70"
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{resolveNavLabel(item)}</span>
                          </span>
                          {item.badge !== undefined && (
                            <span className="rounded-full bg-[#FFD357] px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-[#1C2124]">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sticky Bottom "View Public Site" CTA */}
      <div className="shrink-0 border-t border-white/10 bg-[#14181B] p-3">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFD357] px-4 py-2 text-sm font-bold text-[#1C2124] hover:bg-[#FFE29A] transition-colors"
        >
          <span>{pack.portal.viewPublicSite}</span>
          <ExternalLink className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden bg-[#FAF8F4] text-[#1C2124]">
      {/* Fixed Desktop Sidebar (w-68) */}
      <aside className="hidden lg:flex lg:w-68 lg:shrink-0 lg:flex-col border-e border-white/10 bg-[#1C2124] text-[#FAF8F4]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="INEW Portal Navigation"
        side="start"
        theme="dark"
      >
        <div className="-mx-4 -my-4 h-full">{renderSidebarContent()}</div>
      </Drawer>

      {/* Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 bg-white/95 px-3 py-2 backdrop-blur-md sm:px-6">
          {/* Start: Mobile Menu + Breadcrumbs */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open portal navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#1C2124]/15 bg-white text-[#1C2124] hover:bg-[#FFF6DC] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              <button
                type="button"
                onClick={() => navigate("/portal")}
                className="truncate font-medium text-[#4B5358] hover:text-[#1C2124]"
              >
                {pack.portal.breadcrumbsHome}
              </button>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-[#4B5358] rtl:rotate-180"
                aria-hidden="true"
              />
              <span className="truncate font-bold text-[#1C2124]">{activeItemLabel}</span>
            </nav>
          </div>

          {/* End: Quick Role Switcher + Notifications + LanguageSwitcher + Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Quick Role Switcher Popover */}
            <div ref={roleMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={roleMenuOpen}
                aria-haspopup="menu"
                onClick={() => setRoleMenuOpen((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                <RoleBadge role={user.role} />
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#4B5358] transition-transform ${
                    roleMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {roleMenuOpen && (
                <div
                  role="menu"
                  aria-label={pack.portal.roleSwitcherLabel}
                  className="absolute end-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-[#1C2124]/15 bg-white p-2 shadow-xl"
                >
                  <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                    {pack.portal.roleSwitcherLabel}
                  </div>
                  <div className="space-y-1">
                    {demoPresets.map((preset) => {
                      const active = preset.role === user.role;
                      return (
                        <button
                          key={preset.role}
                          type="button"
                          role="menuitem"
                          onClick={() => handleRoleSwitch(preset.role)}
                          className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-start transition-colors ${
                            active ? "bg-[#FFF6DC]" : "hover:bg-[#FAF8F4]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#1C2124]">
                                {preset.label}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#4B5358] line-clamp-1">
                              {preset.shortTitle}
                            </p>
                          </div>
                          {active && (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Notification Bell Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-expanded={notifOpen}
                aria-haspopup="menu"
                aria-label={pack.portal.notificationsTitle}
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#1C2124]/15 bg-white text-[#1C2124] hover:bg-[#FFF6DC]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {pendingReviewCount > 0 && (
                  <span className="absolute -end-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[10px] font-extrabold tabular-nums text-white">
                    {pendingReviewCount > 9 ? "9+" : pendingReviewCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="menu"
                  aria-label={pack.portal.notificationsTitle}
                  className="absolute end-0 top-full z-50 mt-2 w-[min(21rem,calc(100vw-1.5rem))] rounded-2xl border border-[#1C2124]/15 bg-white p-3 shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-[#1C2124]/10 pb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider rtl:tracking-normal text-[#1C2124]">
                      {pack.portal.notificationsTitle}
                    </span>
                    <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#0369A1]">
                      {pendingReviewCount} {pack.portal.statusInReview}
                    </span>
                  </div>

                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {pendingReviewItems.length === 0 ? (
                      <p className="py-3 text-center text-xs text-[#4B5358]">
                        {pack.portal.noNotifications}
                      </p>
                    ) : (
                      pendingReviewItems.slice(0, 4).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate("/portal/studio");
                          }}
                          className="flex w-full flex-col rounded-xl border border-[#1C2124]/10 bg-[#FAF8F4] px-3 py-2 text-start hover:bg-[#FFF6DC]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase text-[#0369A1]">
                              {item.entityType}
                            </span>
                            <span className="text-[11px] text-[#4B5358]">{item.date}</span>
                          </div>
                          <span className="mt-0.5 text-xs font-bold text-[#1C2124] line-clamp-1">
                            {item.title}
                          </span>
                        </button>
                      ))
                    )}

                    {cmsState.auditLog.slice(0, 3).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-2 rounded-xl px-2.5 py-1.5 text-xs text-[#4B5358]"
                      >
                        <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="font-medium text-[#1C2124] line-clamp-1">
                            {entry.summary}
                          </div>
                          <div className="text-[11px] text-[#4B5358]">
                            {entry.actorName} · {formatDateTime(entry.timestamp, locale)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Compact LanguageSwitcher */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={pack.nav.languageLabel}
                onClick={() => setLangOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-2.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
              >
                <Globe className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <span>{currentLocaleMeta.shortLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${langOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {langOpen && (
                <ul
                  role="listbox"
                  aria-label={pack.nav.languageLabel}
                  className="absolute end-0 top-full z-50 mt-2 w-48 rounded-2xl border border-[#1C2124]/15 bg-white p-1.5 shadow-xl"
                >
                  {localesMeta.map((m) => {
                    const selected = m.code === locale;
                    return (
                      <li key={m.code} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => {
                            setLocale(m.code);
                            setLangOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm ${
                            selected
                              ? "bg-[#FFF6DC] font-bold text-[#1C2124]"
                              : "text-[#2C3236] hover:bg-[#FAF8F4]"
                          }`}
                        >
                          <span>
                            <span className="me-2 text-xs font-bold text-[#4B5358]">
                              {m.shortLabel}
                            </span>
                            {m.nativeName}
                          </span>
                          {selected && <Check className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* User Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#1C2124]/15 bg-white px-2.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#1C2124] text-[11px] font-extrabold text-[#FFD357]">
                  {user.avatarInitials}
                </span>
                <span className="hidden md:inline max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#4B5358]" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute end-0 top-full z-50 mt-2 w-[min(17rem,calc(100vw-1.5rem))] rounded-2xl border border-[#1C2124]/15 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-[#1C2124]/10 px-3 py-2">
                    <div className="text-sm font-bold text-[#1C2124] truncate">{user.name}</div>
                    <bdi dir="ltr" className="block text-xs text-[#4B5358] truncate">
                      {user.email}
                    </bdi>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <RoleBadge role={user.role} />
                    </div>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate("/");
                      }}
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                    >
                      <span>{pack.portal.viewPublicSite}</span>
                      <ExternalLink className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      <span>{pack.portal.signOut}</span>
                      <LogOut className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main ref={mainRef} id="main-content" className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>

        {/* Slim Non-Print Portal Footer */}
        <footer className="shrink-0 border-t border-[#1C2124]/10 bg-white px-4 py-2 text-[11px] text-[#4B5358] sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <span>INEW Control Portal · Role-Based Workspace ({user.role})</span>
          <span className="tabular-nums">
            Last CMS update: {formatDateTime(cmsState.lastUpdatedAt, locale)}
          </span>
        </footer>
      </div>
    </div>
  );
}
