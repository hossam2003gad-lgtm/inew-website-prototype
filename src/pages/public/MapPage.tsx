import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { usePageOverride } from "../../utils/pageOverrides";
import { WorldMapSection } from "../../components/interactive/WorldMapSection";

export function MapPage() {
  const { pack } = useI18n();
  const { navigate } = useRouter();
  const pageOverride = usePageOverride("/map");

  return (
    <div className="bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-3">
        {pageOverride?.noticeBanner && (
          <div className="rounded-2xl border border-[#FFD357] bg-[#FFF6DC] px-4 py-3 text-sm font-semibold text-[#1C2124]">
            {pageOverride.noticeBanner}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
            <span>{pack.nav.backToWebsite}</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#FFF6DC] border border-[#FFD357] px-3 py-1 text-xs font-bold text-[#1C2124]">
              <bdi dir="ltr">/map</bdi> · {pageOverride?.heading || pack.map.standaloneTitle}
            </span>
            <button
              type="button"
              onClick={() => navigate("/declaration")}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#1C2124] px-3 py-1.5 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <span>{pack.declaration.heading}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <WorldMapSection standalone />
    </div>
  );
}
