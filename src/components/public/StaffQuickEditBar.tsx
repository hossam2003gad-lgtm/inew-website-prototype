import { useState } from "react";
import { Check, Edit3, Globe2, LayoutGrid, Navigation, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { Modal } from "../ui";

export function StaffQuickEditBar() {
  const { isAuthenticated, user } = useAuth();
  const { cmsState, updateHeroConfig, updateAnnouncementBanner } = useCms();
  const { locale, isRtl, resolveText } = useI18n();
  const { navigate, pathname } = useRouter();

  const [quickOpen, setQuickOpen] = useState(false);
  const [headline, setHeadline] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [bannerText, setBannerText] = useState("");
  const [bannerEnabled, setBannerEnabled] = useState(true);

  if (!isAuthenticated || !user) return null;

  const openEditor = () => {
    setHeadline(resolveText(cmsState.heroConfig.headline));
    setSubtitle(resolveText(cmsState.heroConfig.subtitle));
    setBannerText(resolveText(cmsState.announcementBanner.text));
    setBannerEnabled(cmsState.announcementBanner.enabled);
    setQuickOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateHeroConfig({
      ...cmsState.heroConfig,
      headline: { ...cmsState.heroConfig.headline, [locale]: headline.trim() },
      subtitle: { ...cmsState.heroConfig.subtitle, [locale]: subtitle.trim() },
    });
    updateAnnouncementBanner({
      ...cmsState.announcementBanner,
      enabled: bannerEnabled,
      text: { ...cmsState.announcementBanner.text, [locale]: bannerText.trim() },
    });
    setQuickOpen(false);
  };

  return (
    <>
      <div className="border-b border-[#FFD357]/60 bg-[#FFF6DC] text-[#1C2124]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
            <span>
              {isRtl
                ? `وضع الموظف (${user.role}): تعديل مباشر بدون برمجة`
                : `Staff Quick-Edit Mode (${user.role}): Zero-Code Live Controls`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1 rounded-full bg-[#1C2124] px-3 py-1 font-bold text-[#FFD357] hover:bg-[#2C3236]"
            >
              <Edit3 className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "تعديل الواجهة والشريط" : "Edit Hero & Banner"}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/portal/menus")}
              className="inline-flex items-center gap-1 rounded-full border border-[#1C2124]/20 bg-white px-3 py-1 font-semibold hover:bg-[#FAF8F4]"
            >
              <Navigation className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "إدارة القوائم" : "Menus"}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/portal/endorsements")}
              className="inline-flex items-center gap-1 rounded-full border border-[#1C2124]/20 bg-white px-3 py-1 font-semibold hover:bg-[#FAF8F4]"
            >
              <Globe2 className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "بيانات الكرة" : "Globe Data"}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/portal/site-control")}
              className="inline-flex items-center gap-1 rounded-full bg-[#0369A1] px-3 py-1 font-bold text-white hover:bg-[#075985]"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "التحكم الشامل" : "Full Site Control"}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(`/portal/site-control?tab=pages&route=${encodeURIComponent(pathname)}`)
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#1C2124]/20 bg-white px-3 py-1 font-semibold hover:bg-[#FAF8F4]"
            >
              <Edit3 className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "تعديل هذه الصفحة" : "Edit This Page"}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/portal")}
              className="inline-flex items-center gap-1 rounded-full border border-[#1C2124]/20 bg-white px-3 py-1 font-semibold hover:bg-[#FAF8F4]"
            >
              <LayoutGrid className="h-3 w-3" aria-hidden="true" />
              <span>{isRtl ? "لوحة التحكم" : "Portal"}</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        title={isRtl ? "تعديل مباشر للصفحة الرئيسية (بدون برمجة)" : "Zero-Code Live Homepage Editor"}
        subtitle={
          isRtl
            ? `تعديل مباشر للغة الحالية (${locale.toUpperCase()}).`
            : `Live edit for active locale (${locale.toUpperCase()}).`
        }
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#4B5358] mb-1">
              {isRtl ? "العنوان الرئيسي (Hero Headline)" : "Hero Headline"}
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#4B5358] mb-1">
              {isRtl ? "النص التمهيدي (Subtitle)" : "Hero Subtitle"}
            </label>
            <textarea
              rows={3}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#1C2124] cursor-pointer">
            <input
              type="checkbox"
              checked={bannerEnabled}
              onChange={(e) => setBannerEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#1C2124]"
            />
            <span>{isRtl ? "إظهار شريط الإعلانات العلوي" : "Show Top Announcement Banner"}</span>
          </label>
          {bannerEnabled && (
            <div>
              <label className="block text-xs font-bold text-[#4B5358] mb-1">
                {isRtl ? "نص شريط الإعلان" : "Announcement Banner Text"}
              </label>
              <input
                type="text"
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
              />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="inline-flex items-center gap-1 rounded-full border border-[#1C2124]/20 px-4 py-2 text-xs font-bold"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRtl ? "إلغاء" : "Cancel"}</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-full bg-[#1C2124] px-5 py-2 text-xs font-bold text-[#FFD357]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRtl ? "حفظ ونشر فوراً" : "Save & Apply Live"}</span>
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
