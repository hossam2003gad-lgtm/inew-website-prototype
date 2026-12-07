import { useState } from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { useAnalytics } from "../../context/AnalyticsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";

export function CookieBanner() {
  const { pack, isRtl } = useI18n();
  const { navigate } = useRouter();
  const { consent, setConsentLevel } = useAnalytics();
  const [detailsOpen, setDetailsOpen] = useState(false);

  if (consent !== null) return null;

  return (
    <aside
      aria-label={pack.common.cookieBanner.title}
      className="fixed bottom-20 md:bottom-4 start-4 z-50 w-[min(430px,calc(100vw-2rem))] rounded-[26px] border border-[#1C2124]/18 bg-white/95 backdrop-blur-md p-4 shadow-floating"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[#1C2124]">
            {pack.common.cookieBanner.title}
          </h2>
          <p className="mt-1 text-xs text-[#4B5358] leading-relaxed">
            {pack.common.cookieBanner.desc}{" "}
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate("/privacy");
              }}
              className="font-semibold text-[#0369A1] underline underline-offset-2"
            >
              {pack.common.cookieBanner.privacyLink}
            </a>
          </p>

          <button
            type="button"
            onClick={() => setDetailsOpen((o) => !o)}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0369A1] hover:underline"
          >
            <span>
              {isRtl ? "تفاصيل ملفات تعريف الارتباط" : "Cookie & telemetry details"}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                detailsOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {detailsOpen && (
            <div className="mt-2 rounded-2xl border border-[#1C2124]/10 bg-[#FAF8F4] p-2.5 text-[11px] text-[#2C3236] space-y-1">
              <div>
                <strong className="text-[#1C2124]">Essential:</strong>{" "}
                <code dir="ltr">inew_consent</code>, <code dir="ltr">inew_locale</code> (preferences &amp; RTL)
              </div>
              <div>
                <strong className="text-[#1C2124]">Analytics (Opt-in):</strong>{" "}
                <code dir="ltr">inew_vid</code>, <code dir="ltr">inew_sid</code> (pageviews, scroll depth, globe clicks &amp; dwell time)
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConsentLevel("all")}
              className="min-h-[40px] rounded-full bg-[#1C2124] px-4 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
            >
              {pack.common.cookieBanner.acceptAll}
            </button>
            <button
              type="button"
              onClick={() => setConsentLevel("essential")}
              className="min-h-[40px] rounded-full border border-[#1C2124]/20 bg-[#FAF8F4] px-4 py-1.5 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              {pack.common.cookieBanner.essentialOnly}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
