import { useState } from "react";
import { ArrowUpRight, ChevronDown, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { Drawer } from "../ui";

interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}

export function MobileNavDrawer({
  open,
  onClose,
  onOpenSearch,
}: MobileNavDrawerProps) {
  const { cmsState } = useCms();
  const { locale, setLocale, localesMeta, pack, resolveText } = useI18n();
  const { navigate, isActive } = useRouter();
  const { isAuthenticated } = useAuth();

  const [expandedGroupId, setExpandedGroupId] = useState<string | null>("nav-issue");

  const navMenus = [...cmsState.navigationMenus]
    .filter((m) => m.visible)
    .sort((a, b) => a.order - b.order);

  const topLinks = [...cmsState.topBarLinks]
    .filter((l) => l.visible)
    .sort((a, b) => a.order - b.order);

  const go = (to: string, external?: boolean) => {
    onClose();
    if (external) {
      window.open(to, "_blank", "noopener,noreferrer");
      return;
    }
    navigate(to);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={pack.meta.siteTitle}
      side="end"
      theme="light"
      closeLabel={pack.nav.closeMenu}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => go("/take-action/join")}
            className="min-h-[44px] rounded-xl bg-[#FFD357] px-3 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
          >
            {pack.nav.joinInew}
          </button>
          <button
            type="button"
            onClick={() => go(isAuthenticated ? "/portal" : "/portal/login")}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1C2124] px-3 py-2 text-xs font-bold text-white hover:bg-[#2C3236] transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#FFD357]" aria-hidden="true" />
            <span>{isAuthenticated ? pack.nav.openPortal : pack.nav.portalLogin}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Search Trigger */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSearch();
          }}
          className="flex w-full min-h-[44px] items-center gap-2.5 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2.5 text-sm font-medium text-[#4B5358] hover:border-[#1C2124]/40 transition-colors"
        >
          <Search className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
          <span>{pack.nav.searchShortcut}</span>
        </button>

        {/* Accordion Primary Navigation */}
        <nav aria-label="Mobile navigation" className="space-y-2">
          {navMenus.map((group) => {
            const visibleChildren = [...group.children]
              .filter((c) => c.visible)
              .sort((a, b) => a.order - b.order);
            const isExpanded = expandedGroupId === group.id;

            return (
              <div
                key={group.id}
                className="overflow-hidden rounded-2xl border border-[#1C2124]/12 bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedGroupId(isExpanded ? null : group.id)
                  }
                  className="flex w-full min-h-[44px] items-center justify-between gap-2 px-3.5 py-2.5 text-start text-sm font-bold text-[#1C2124] hover:bg-[#FFF6DC]/60 transition-colors"
                >
                  <span>{resolveText(group.label)}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#4B5358] transition-transform duration-150 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isExpanded && (
                  <div className="border-t border-[#1C2124]/10 bg-[#FAF8F4]/70 p-1.5 space-y-1">
                    {visibleChildren.map((child) => {
                      const active = !child.external && isActive(child.to, true);
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => go(child.to, child.external)}
                          className={`flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs font-semibold transition-colors ${
                            active
                              ? "bg-[#FFD357] text-[#1C2124]"
                              : "text-[#2C3236] hover:bg-white"
                          }`}
                        >
                          <span className="truncate">{resolveText(child.label)}</span>
                          {child.external && (
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#0369A1] rtl-flip" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => go(group.to)}
                      className="flex w-full min-h-[40px] items-center justify-between rounded-xl px-3 py-1.5 text-start text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]/60"
                    >
                      <span>{pack.nav.exploreSection}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Utility Links */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358] px-1">
            INEW
          </div>
          <div className="grid grid-cols-2 gap-2">
            {topLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.to, item.external)}
                className="min-h-[44px] rounded-xl border border-[#1C2124]/12 bg-white px-3 py-2 text-start text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
              >
                {resolveText(item.label)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go("/map")}
              className="min-h-[44px] rounded-xl border border-[#1C2124]/12 bg-white px-3 py-2 text-start text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
            >
              {pack.map.heading}
            </button>
          </div>
        </div>

        {/* 7-Language Selector Grid */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358] px-1">
            {pack.nav.languageLabel}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {localesMeta.map((item) => {
              const selected = item.code === locale;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                    selected
                      ? "border-[#1C2124] bg-[#1C2124] font-bold text-[#FFD357]"
                      : "border-[#1C2124]/12 bg-white font-medium text-[#2C3236] hover:bg-[#FFF6DC]"
                  }`}
                >
                  <span>{item.nativeName}</span>
                  <span className="text-[10px] uppercase opacity-75">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
