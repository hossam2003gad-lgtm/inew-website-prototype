import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe,
  Menu,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { DropdownMenu } from "../ui";

export function InewStarburstMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <rect width="64" height="64" rx="14" fill="#1C2124" />
      <g stroke="#FFD357" strokeWidth="4" strokeLinecap="round">
        <line x1="32" y1="10" x2="32" y2="21" />
        <line x1="32" y1="43" x2="32" y2="54" />
        <line x1="10" y1="32" x2="21" y2="32" />
        <line x1="43" y1="32" x2="54" y2="32" />
        <line x1="16.5" y1="16.5" x2="24.2" y2="24.2" />
        <line x1="39.8" y1="39.8" x2="47.5" y2="47.5" />
        <line x1="47.5" y1="16.5" x2="39.8" y2="24.2" />
        <line x1="24.2" y1="39.8" x2="16.5" y2="47.5" />
      </g>
      <circle cx="32" cy="32" r="5.5" fill="#FFD357" />
    </svg>
  );
}

interface PublicHeaderProps {
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
}

export function PublicHeader({
  onOpenSearch,
  onOpenMobileMenu,
}: PublicHeaderProps) {
  const { cmsState } = useCms();
  const { locale, setLocale, localesMeta, pack, resolveText } = useI18n();
  const { navigate, isActive } = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [langOpen, setLangOpen] = useState(false);
  const langContainerRef = useRef<HTMLDivElement | null>(null);
  const langTriggerRef = useRef<HTMLButtonElement | null>(null);
  const langListboxId = useId();

  const activeLocaleMeta =
    localesMeta.find((l) => l.code === locale) ?? localesMeta[0];

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        langContainerRef.current &&
        !langContainerRef.current.contains(e.target as Node)
      ) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangOpen(false);
        langTriggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  const topLinks = [...cmsState.topBarLinks]
    .filter((l) => l.visible)
    .sort((a, b) => a.order - b.order);

  const navMenus = [...cmsState.navigationMenus]
    .filter((m) => m.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
      {/* WCAG 2.2 AA Skip Link */}
      <a href="#main-content" className="skip-link">
        {pack.nav.skipToContent}
      </a>

      {/* Dark #1C2124 Top Utility Bar */}
      <div className="bg-[#1C2124] text-[#FAF8F4] border-b border-white/10 dark-chrome">
        <div className="mx-auto flex min-h-[42px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Dynamic Top Utility Links */}
          <nav
            aria-label="Utility navigation"
            className="hidden md:flex items-center gap-1"
          >
            {topLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <a
                  key={item.id}
                  href={item.to}
                  onClick={(e) => {
                    if (!item.external) {
                      e.preventDefault();
                      navigate(item.to);
                    }
                  }}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#FFD357] text-[#1C2124]"
                      : "text-[#FAF8F4]/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{resolveText(item.label)}</span>
                  {item.external && (
                    <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Compact mobile brand hint */}
          <div className="flex md:hidden items-center gap-2 text-xs font-semibold text-[#FFD357]">
            <span>inew.org</span>
          </div>

          {/* Right Utility Controls: Search + 7-Language Dropdown + Portal Gateway */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={pack.nav.search}
              className="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#FAF8F4] hover:bg-white/15 transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-[#FFD357]" aria-hidden="true" />
              <span className="hidden sm:inline">{pack.nav.search}</span>
              <kbd className="hidden lg:inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-[#D1D5DB]">
                Ctrl+K
              </kbd>
            </button>

            {/* Compact 7-Language Switcher Dropdown */}
            <div ref={langContainerRef} className="relative">
              <button
                ref={langTriggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-controls={langOpen ? langListboxId : undefined}
                aria-label={pack.nav.languageLabel}
                onClick={() => setLangOpen((o) => !o)}
                className="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#FAF8F4] hover:bg-white/15 transition-colors"
              >
                <Globe className="h-3.5 w-3.5 text-[#FFD357]" aria-hidden="true" />
                <span>{activeLocaleMeta.shortLabel}</span>
                <span className="hidden sm:inline text-[#D1D5DB] font-normal">
                  · {activeLocaleMeta.nativeName}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    langOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langOpen && (
                <ul
                  id={langListboxId}
                  role="listbox"
                  aria-label={pack.nav.languageLabel}
                  className="absolute end-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-[#1C2124]/15 bg-white p-1.5 text-[#1C2124] shadow-xl"
                >
                  {localesMeta.map((item) => {
                    const selected = item.code === locale;
                    return (
                      <li
                        key={item.code}
                        role="option"
                        aria-selected={selected}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setLocale(item.code);
                            setLangOpen(false);
                            langTriggerRef.current?.focus();
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                            selected
                              ? "bg-[#FFF6DC] font-bold text-[#1C2124]"
                              : "text-[#2C3236] hover:bg-[#FAF8F4]"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="inline-flex w-7 justify-center rounded bg-[#1C2124]/8 px-1 py-0.5 text-[10px] font-bold uppercase text-[#1C2124]">
                              {item.shortLabel}
                            </span>
                            <span>{item.nativeName}</span>
                          </span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Prominent Portals Gateway CTA */}
            <a
              href={isAuthenticated ? "/portal" : "/portal/login"}
              data-testid="header-portal-cta"
              onClick={(e) => {
                e.preventDefault();
                navigate(isAuthenticated ? "/portal" : "/portal/login");
              }}
              className="inline-flex min-h-[36px] sm:min-h-[32px] items-center gap-1.5 rounded-lg bg-[#FFD357] px-2.5 sm:px-3 py-1 text-xs font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
            >
              {isAuthenticated && user ? (
                <>
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1C2124] text-[9px] font-extrabold text-[#FFD357]">
                    {user.avatarInitials}
                  </span>
                  <span>{pack.nav.openPortal}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pack.nav.controlPortals}</span>
                </>
              )}
            </a>
          </div>
        </div>
      </div>

      {/* Primary Brand & Dynamic Dropdown Navigation Bar */}
      <div className="border-b-2 border-[#1C2124] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 sm:h-[70px] max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          {/* Starburst Brand Mark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
            className="group flex items-center gap-3 min-w-0 rounded-xl py-1 pe-2"
          >
            <InewStarburstMark className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl sm:text-2xl font-bold tracking-tight text-[#1C2124]">
                  {resolveText(cmsState.siteConfig?.siteTitle) || pack.meta.siteTitle}
                </span>
                <span className="hidden xl:inline-block h-1.5 w-1.5 rounded-full bg-[#FFD357] ring-1 ring-[#1C2124]/40" aria-hidden="true" />
              </div>
              <p className="hidden sm:block truncate text-[11px] font-medium text-[#4B5358] max-w-[260px]">
                {resolveText(cmsState.siteConfig?.tagline) || pack.meta.tagline}
              </p>
            </div>
          </a>

          {/* Desktop Dynamic Dropdown Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {navMenus.map((group) => {
              const visibleChildren = [...group.children]
                .filter((c) => c.visible)
                .sort((a, b) => a.order - b.order);
              const groupActive =
                isActive(group.to) ||
                visibleChildren.some((c) => !c.external && isActive(c.to));

              if (visibleChildren.length === 0) {
                return (
                  <a
                    key={group.id}
                    href={group.to}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(group.to);
                    }}
                    className={`inline-flex min-h-[40px] items-center rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                      groupActive
                        ? "bg-[#FFD357] text-[#1C2124]"
                        : "text-[#1C2124] hover:bg-[#FFF6DC]"
                    }`}
                  >
                    {resolveText(group.label)}
                  </a>
                );
              }

              return (
                <DropdownMenu
                  key={group.id}
                  label={resolveText(group.label)}
                  align="start"
                  hoverOpen={true}
                  triggerClassName={
                    groupActive
                      ? "bg-[#FFF6DC] text-[#1C2124] ring-1 ring-[#1C2124]/15"
                      : "text-[#1C2124] hover:bg-[#FFF6DC]"
                  }
                  panelClassName="w-[340px] p-2"
                >
                  {(close) => (
                    <div className="space-y-1">
                      {visibleChildren.map((child) => {
                        const childActive = !child.external && isActive(child.to, true);
                        const desc = child.description ? resolveText(child.description) : "";
                        const badgeText = child.badge ? resolveText(child.badge) : "";

                        return (
                          <a
                            key={child.id}
                            href={child.to}
                            target={child.external ? "_blank" : undefined}
                            rel={child.external ? "noopener noreferrer" : undefined}
                            onClick={(e) => {
                              if (!child.external) {
                                e.preventDefault();
                                close();
                                navigate(child.to);
                              } else {
                                close();
                              }
                            }}
                            className={`group/item flex items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 text-start transition-colors ${
                              childActive
                                ? "bg-[#FFF6DC] text-[#1C2124]"
                                : "hover:bg-[#FAF8F4] text-[#1C2124]"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-semibold text-[#1C2124] group-hover/item:text-[#0369A1]">
                                  {resolveText(child.label)}
                                </span>
                                {badgeText && (
                                  <span className="rounded-full bg-[#FFD357] px-2 py-0.5 text-[10px] font-bold text-[#1C2124]">
                                    {badgeText}
                                  </span>
                                )}
                              </div>
                              {desc && (
                                <p className="mt-0.5 line-clamp-2 text-xs text-[#4B5358] leading-snug">
                                  {desc}
                                </p>
                              )}
                            </div>
                            {child.external && (
                              <ArrowUpRight
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#0369A1] rtl-flip"
                                aria-hidden="true"
                              />
                            )}
                          </a>
                        );
                      })}

                      <div className="mt-1 border-t border-[#1C2124]/10 pt-1.5 px-1">
                        <a
                          href={group.to}
                          onClick={(e) => {
                            e.preventDefault();
                            close();
                            navigate(group.to);
                          }}
                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE]/60 transition-colors"
                        >
                          <span>
                            {pack.nav.exploreSection}: {resolveText(group.label)}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  )}
                </DropdownMenu>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={cmsState.siteConfig?.headerCtaTo || "/take-action/join"}
              onClick={(e) => {
                e.preventDefault();
                navigate(cmsState.siteConfig?.headerCtaTo || "/take-action/join");
              }}
              className="hidden sm:inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#1C2124]/20 bg-[#FFD357] px-4 py-2 text-sm font-bold text-[#1C2124] hover:bg-[#F4C138] transition-colors"
            >
              {resolveText(cmsState.siteConfig?.headerCtaLabel) || pack.nav.joinInew}
            </a>

            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label={pack.nav.menuLabel}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-[#1C2124]/20 bg-white text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
