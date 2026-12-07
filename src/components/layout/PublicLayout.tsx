import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, CheckCircle2, Mail } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useToast } from "../../context/ToastContext";
import { ScrollProgressBeam } from "../motion/MotionPrimitives";
import { StaffQuickEditBar } from "../public/StaffQuickEditBar";
import { CookieBanner } from "./CookieBanner";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { MobileBottomNav } from "./MobileBottomNav";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";

const InewChatbotWidget = lazy(() =>
  import("../public/InewChatbotWidget").then((m) => ({
    default: m.InewChatbotWidget,
  }))
);

export function PersistentNewsletterBar() {
  const { cmsState } = useCms();
  const { pack } = useI18n();
  const { pushToast } = useToast();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const archiveUrl =
    cmsState.siteConfig?.newsletterArchiveUrl ||
    "https://us2.campaign-archive.com/home/?u=3204c6af94488f67288230fd2&id=5d2ad7ad41";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    if (!consent) return;
    setSubscribed(true);
    pushToast({
      variant: "success",
      title: pack.takeAction.newsletter.successMsg,
    });
  };

  return (
    <section
      aria-label={pack.takeAction.newsletter.stripTitle}
      className="border-t border-[#1C2124]/15 bg-[#FFF6DC]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#0369A1]">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Mailchimp · GDPR</span>
          </div>
          <h2 className="mt-1 font-editorial text-xl sm:text-2xl font-bold text-[#1C2124]">
            {pack.takeAction.newsletter.stripTitle}
          </h2>
          <p className="mt-1 text-sm text-[#2C3236]">
            {pack.takeAction.newsletter.stripDesc}{" "}
            <a
              href={archiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0369A1] underline underline-offset-2"
            >
              <span>{pack.takeAction.newsletter.archiveLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
            </a>
          </p>
        </div>

        {subscribed ? (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#15803D]/30 bg-white px-4 py-3 text-sm font-semibold text-[#15803D]">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{pack.takeAction.newsletter.successMsg}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="persistent-newsletter-email" className="sr-only">
                {pack.takeAction.newsletter.emailPlaceholder}
              </label>
              <input
                id="persistent-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={pack.takeAction.newsletter.emailPlaceholder}
                className="flex-1 min-h-[44px] rounded-xl border border-[#1C2124]/20 bg-white px-3.5 py-2 text-sm text-[#1C2124] placeholder:text-[#4B5358]"
              />
              <button
                type="submit"
                disabled={!consent}
                className="min-h-[44px] shrink-0 rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {pack.takeAction.newsletter.submitBtn}
              </button>
            </div>
            <label className="flex items-start gap-2 text-xs text-[#2C3236] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 rounded border-[#1C2124]/30 accent-[#1C2124]"
              />
              <span>{pack.takeAction.newsletter.consentLabel}</span>
            </label>
          </form>
        )}
      </div>
    </section>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cmsState } = useCms();
  const { resolveText } = useI18n();

  const siteConfig = cmsState.siteConfig;
  const newsletterVisible =
    (cmsState.siteSections.find((s) => s.key === "newsletter")?.visible ?? true) &&
    (siteConfig?.newsletterBarEnabled ?? true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      className="min-h-[100dvh] flex flex-col bg-[#FAF8F4] text-[#1C2124]"
      style={
        siteConfig
          ? { backgroundColor: siteConfig.themeSurfacePaper, color: siteConfig.themeInk }
          : undefined
      }
    >
      <ScrollProgressBeam />
      <PublicHeader
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMobileMenu={() => setMobileOpen(true)}
      />
      {siteConfig?.maintenanceEnabled && (
        <div
          role="status"
          className="border-b border-[#D97706]/30 bg-[#FEF3C7] px-4 py-2 text-center text-xs font-bold text-[#92400E]"
        >
          {resolveText(siteConfig.maintenanceMessage)}
        </div>
      )}
      <StaffQuickEditBar />

      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 outline-none">
        {children}
      </main>

      {newsletterVisible && <PersistentNewsletterBar />}

      <PublicFooter />
      {(siteConfig?.cookieBannerEnabled ?? true) && <CookieBanner />}
      {(siteConfig?.mobileBottomNavEnabled ?? true) && <MobileBottomNav />}

      {(siteConfig?.chatbotEnabled ?? true) && (
        <Suspense fallback={null}>
          <InewChatbotWidget />
        </Suspense>
      )}

      <MobileNavDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
