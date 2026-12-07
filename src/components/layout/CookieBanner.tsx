import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";

const COOKIE_STORAGE_KEY = "inew_cookie_consent_v1";

export function CookieBanner() {
  const { pack } = useI18n();
  const { navigate } = useRouter();

  const [choice, setChoice] = useState<"all" | "essential" | null>(() => {
    if (typeof window === "undefined") return "essential";
    try {
      const saved = window.localStorage.getItem(COOKIE_STORAGE_KEY);
      if (saved === "all" || saved === "essential") return saved;
      return null;
    } catch {
      return null;
    }
  });

  if (choice !== null) return null;

  const persistChoice = (val: "all" | "essential") => {
    setChoice(val);
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, val);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <aside
      aria-label={pack.common.cookieBanner.title}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom,1rem))] start-4 z-50 w-[min(420px,calc(100vw-2rem))] rounded-2xl border border-[#1C2124]/20 bg-white p-4 shadow-xl"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF6DC] border border-[#FFD357] text-[#1C2124]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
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
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => persistChoice("all")}
              className="min-h-[38px] rounded-xl bg-[#1C2124] px-3 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] transition-colors"
            >
              {pack.common.cookieBanner.acceptAll}
            </button>
            <button
              type="button"
              onClick={() => persistChoice("essential")}
              className="min-h-[38px] rounded-xl border border-[#1C2124]/20 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1C2124] hover:bg-[#FFF6DC] transition-colors"
            >
              {pack.common.cookieBanner.essentialOnly}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
