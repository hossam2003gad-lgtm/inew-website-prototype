import { ArrowLeft, ArrowUpRight, Calendar, Sparkles } from "lucide-react";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";

export function CustomPageView() {
  const { cmsState } = useCms();
  const { isRtl } = useI18n();
  const { params, navigate } = useRouter();

  const slug = (params.slug || "").toLowerCase();
  const page = cmsState.customPages.find(
    (p) => p.slug.toLowerCase() === slug && p.status === "published"
  );

  if (!page) {
    return (
      <div className="bg-[#FAF8F4] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#1C2124]/15 bg-white p-8 text-center space-y-4">
            <h1 className="font-editorial text-3xl font-bold text-[#1C2124]">
              {isRtl ? "الصفحة غير موجودة أو غير منشورة" : "Custom page not found or unpublished"}
            </h1>
            <p className="text-sm text-[#4B5358]">
              {isRtl
                ? `المسار /p/${slug} غير متاح للعامة حالياً.`
                : `The path /p/${slug} is currently unpublished or does not exist.`}
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2 text-sm font-bold text-[#FFD357]"
            >
              <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden="true" />
              <span>{isRtl ? "العودة للرئيسية" : "Back to Home"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const blocks = page.body
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="bg-[#FAF8F4] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1C2124]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFF6DC]"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl-flip" aria-hidden="true" />
          <span>{isRtl ? "العودة للموقع الرئيسي" : "Back to website"}</span>
        </button>

        <article className="rounded-3xl border border-[#1C2124]/15 bg-white p-7 sm:p-10 shadow-xs space-y-6">
          <header className="space-y-3 border-b border-[#1C2124]/10 pb-6">
            {page.kicker && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6DC] border border-[#FFD357] px-3 py-1 text-xs font-bold text-[#1C2124]">
                <Sparkles className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
                <span>{page.kicker}</span>
              </div>
            )}
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#1C2124] leading-tight">
              {page.title}
            </h1>
            {page.subtitle && (
              <p className="text-base sm:text-lg text-[#4B5358] leading-relaxed">
                {page.subtitle}
              </p>
            )}
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5358]">
              <Calendar className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
              <span>Updated: {page.updatedAt}</span>
            </div>
          </header>

          <div className="space-y-4 text-base text-[#2C3236] leading-relaxed">
            {blocks.map((block, i) => {
              const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
              const isBulletList =
                lines.length > 1 && lines.every((l) => l.startsWith("- ") || l.startsWith("* "));
              if (isBulletList) {
                return (
                  <ul key={i} className="list-disc ps-6 space-y-2">
                    {lines.map((l, li) => (
                      <li key={li}>{l.replace(/^[-*]\s+/, "")}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={i}>{block}</p>;
            })}
          </div>

          {page.ctaLabel && page.ctaTo && (
            <div className="pt-4 border-t border-[#1C2124]/10">
              <button
                type="button"
                onClick={() => navigate(page.ctaTo!)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C2124] px-5 py-2.5 text-sm font-bold text-[#FFD357] hover:bg-[#2C3236]"
              >
                <span>{page.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
