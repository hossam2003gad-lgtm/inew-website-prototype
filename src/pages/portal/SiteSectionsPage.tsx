import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Megaphone,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import type {
  AiProviderConfig,
  AiProviderMode,
  AnnouncementBannerConfig,
  HeroBannerConfig,
} from "../../types/cms";
import {
  MultilingualLocalizedInput,
  PortalHero,
  RestrictedNotice,
} from "./portalShared";

export default function SiteSectionsPage() {
  const { can } = useAuth();
  const {
    cmsState,
    resetCounter,
    updateSiteSections,
    updateAnnouncementBanner,
    updateHeroConfig,
    addKnowledgeFile,
    deleteKnowledgeFile,
    updateAiSettings,
  } = useCms();
  const { pack } = useI18n();
  const { navigate } = useRouter();

  const canManage = can("manage_sections");

  const [bannerDraft, setBannerDraft] = useState<AnnouncementBannerConfig>(
    cmsState.announcementBanner
  );
  const [heroDraft, setHeroDraft] = useState<HeroBannerConfig>(cmsState.heroConfig);
  const [aiDraft, setAiDraft] = useState<AiProviderConfig>(cmsState.aiSettings);

  useEffect(() => {
    setBannerDraft(cmsState.announcementBanner);
    setHeroDraft(cmsState.heroConfig);
    setAiDraft(cmsState.aiSettings);
  }, [cmsState.announcementBanner, cmsState.heroConfig, cmsState.aiSettings, resetCounter]);

  const handleUploadKnowledgeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    addKnowledgeFile({
      id: `doc-${Date.now()}`,
      filename: file.name,
      title: file.name.replace(/\.[^.]+$/, ""),
      category: "Staff Portal Upload",
      content: text.slice(0, 20000),
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString().slice(0, 10),
      uploadedBy: "Staff Portal",
    });
    e.target.value = "";
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    if (!canManage) return;
    const sorted = [...cmsState.siteSections].sort((a, b) => a.order - b.order);
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const copy = [...sorted];
    const tmp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = tmp;
    updateSiteSections(copy.map((s, i) => ({ ...s, order: i + 1 })));
  };

  const toggleSectionVisibility = (id: string) => {
    if (!canManage) return;
    updateSiteSections(
      cmsState.siteSections.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      )
    );
  };

  const orderedSections = [...cmsState.siteSections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <PortalHero
        eyebrow="Homepage & Layout Controls"
        title={pack.portal.navSections}
        subtitle="Toggle section visibility, reorder homepage blocks, and edit the Announcement Strip, Hero headline, primary CTA, and Featured Spotlight."
        actions={
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFD357] px-4 py-2 text-xs font-bold text-[#1C2124] hover:bg-[#FFE29A]"
          >
            <span>{pack.portal.viewPublicSite}</span>
            <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        }
      />

      {!canManage && (
        <RestrictedNotice
          requiredRoles="Super Admin, Editorial Lead"
          message="Site Sections & Hero configuration requires Admin or Editorial Lead permissions."
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Homepage Sections Order & Visibility */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-3">
          <div className="border-b border-[#1C2124]/10 pb-3">
            <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
              Homepage Sections Order &amp; Visibility
            </h2>
            <p className="text-xs text-[#4B5358]">
              Show/hide or reorder blocks rendered on the public HomePage.
            </p>
          </div>

          <div className="space-y-2">
            {orderedSections.map((sec, idx) => (
              <div
                key={sec.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 ${
                  sec.visible
                    ? "border-[#1C2124]/12 bg-[#FAF8F4]"
                    : "border-[#F59E0B]/40 bg-[#FFFBEB]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#1C2124] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#FFD357]">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-sm text-[#1C2124]">{sec.label}</span>
                    {!sec.visible && (
                      <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#4B5358] leading-snug">{sec.description}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!canManage || idx === 0}
                    aria-label={`Move ${sec.label} up`}
                    onClick={() => moveSection(idx, -1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canManage || idx === orderedSections.length - 1}
                    aria-label={`Move ${sec.label} down`}
                    onClick={() => moveSection(idx, 1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canManage}
                    aria-label={sec.visible ? `Hide ${sec.label}` : `Show ${sec.label}`}
                    onClick={() => toggleSectionVisibility(sec.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1C2124]/12 bg-white disabled:opacity-35"
                  >
                    {sec.visible ? (
                      <Eye className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Announcement Strip + Hero & Spotlight Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Announcement Banner Editor */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAnnouncementBanner(bannerDraft);
            }}
            className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  Announcement Strip
                </h2>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-[#1C2124]">
                <input
                  type="checkbox"
                  disabled={!canManage}
                  checked={bannerDraft.enabled}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#15803D]"
                />
                <span>Banner Enabled</span>
              </label>
            </div>

            <MultilingualLocalizedInput
              label="Badge Label"
              value={bannerDraft.badge}
              disabled={!canManage}
              onChange={(badge) => setBannerDraft({ ...bannerDraft, badge })}
            />
            <MultilingualLocalizedInput
              label="Announcement Text"
              value={bannerDraft.text}
              disabled={!canManage}
              multiline
              onChange={(text) => setBannerDraft({ ...bannerDraft, text })}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <MultilingualLocalizedInput
                label="Action Link Label"
                value={bannerDraft.linkLabel}
                disabled={!canManage}
                onChange={(linkLabel) => setBannerDraft({ ...bannerDraft, linkLabel })}
              />
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Target Route
                </label>
                <input
                  type="text"
                  dir="ltr"
                  disabled={!canManage}
                  value={bannerDraft.linkTo}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, linkTo: e.target.value })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm font-mono disabled:bg-[#F3F4F6]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canManage}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Announcement Strip</span>
              </button>
            </div>
          </form>

          {/* Hero & Spotlight Editor */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateHeroConfig(heroDraft);
            }}
            className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[#1C2124]/10 pb-3">
              <Sparkles className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                Hero Headline, Primary CTA &amp; Spotlight
              </h2>
            </div>

            <MultilingualLocalizedInput
              label="Hero Headline"
              value={heroDraft.headline}
              disabled={!canManage}
              onChange={(headline) => setHeroDraft({ ...heroDraft, headline })}
            />
            <MultilingualLocalizedInput
              label="Hero Subtitle"
              value={heroDraft.subtitle}
              disabled={!canManage}
              multiline
              onChange={(subtitle) => setHeroDraft({ ...heroDraft, subtitle })}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <MultilingualLocalizedInput
                label="Primary CTA Label"
                value={heroDraft.primaryCtaLabel}
                disabled={!canManage}
                onChange={(primaryCtaLabel) =>
                  setHeroDraft({ ...heroDraft, primaryCtaLabel })
                }
              />
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Primary CTA Route
                </label>
                <input
                  type="text"
                  dir="ltr"
                  disabled={!canManage}
                  value={heroDraft.primaryCtaTo}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, primaryCtaTo: e.target.value })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm font-mono disabled:bg-[#F3F4F6]"
                />
              </div>
            </div>

            <MultilingualLocalizedInput
              label="Featured Spotlight Title"
              value={heroDraft.spotlightTitle}
              disabled={!canManage}
              onChange={(spotlightTitle) => setHeroDraft({ ...heroDraft, spotlightTitle })}
            />
            <MultilingualLocalizedInput
              label="Featured Spotlight Summary"
              value={heroDraft.spotlightBody}
              disabled={!canManage}
              multiline
              onChange={(spotlightBody) => setHeroDraft({ ...heroDraft, spotlightBody })}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canManage}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Hero &amp; Spotlight</span>
              </button>
            </div>
          </form>

          {/* AI Assistant Knowledge Base & Free/Chinese LLM Config */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAiSettings(aiDraft);
            }}
            className="rounded-2xl border border-[#1C2124]/12 bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2124]/10 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                <h2 className="font-editorial text-lg font-bold text-[#1C2124]">
                  AI Assistant &amp; Attached Organisation Files
                </h2>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2124] px-3.5 py-1.5 text-xs font-bold text-[#FFD357] cursor-pointer hover:bg-[#2C3236]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Attach File (.md / .txt / .csv)</span>
                <input
                  type="file"
                  accept=".txt,.md,.csv,.json"
                  onChange={handleUploadKnowledgeFile}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-2">
              {cmsState.knowledgeFiles.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#1C2124]/10 bg-[#FAF8F4] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-bold text-[#1C2124] truncate">{doc.filename}</div>
                      <div className="text-[11px] text-[#4B5358] truncate">
                        {doc.title} · {doc.category}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() => deleteKnowledgeFile(doc.id)}
                    aria-label={`Remove ${doc.filename}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#B91C1C] hover:bg-red-50 disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  LLM Provider Mode (Free / Chinese / Global)
                </label>
                <select
                  disabled={!canManage}
                  value={aiDraft.providerMode}
                  onChange={(e) =>
                    setAiDraft({
                      ...aiDraft,
                      providerMode: e.target.value as AiProviderMode,
                    })
                  }
                  className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 bg-white px-3 py-2 text-sm text-[#1C2124]"
                >
                  <option value="auto_free">Auto Free Keyless (Kilo + Pollinations + Local RAG)</option>
                  <option value="zhipu_glm">Zhipu GLM-4-Flash (Chinese Free Tier)</option>
                  <option value="deepseek">DeepSeek Chat (Chinese)</option>
                  <option value="qwen_dashscope">Alibaba Qwen DashScope (Chinese)</option>
                  <option value="siliconflow">SiliconFlow Qwen2.5-7B-Instruct (Chinese Free)</option>
                  <option value="groq">Groq Llama 3.3 70B</option>
                  <option value="gemini">Google Gemini 2.5 Flash</option>
                  <option value="kilo_free">Kilo Free Gateway (No Key Required)</option>
                  <option value="pollinations_free">Pollinations Free (No Key Required)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider rtl:tracking-normal text-[#4B5358]">
                  Optional API Key (Stored locally only)
                </label>
                <input
                  type="password"
                  dir="ltr"
                  disabled={!canManage}
                  value={aiDraft.apiKey}
                  onChange={(e) => setAiDraft({ ...aiDraft, apiKey: e.target.value })}
                  placeholder="Optional for DeepSeek / Zhipu GLM / Qwen..."
                  className="w-full min-h-[42px] rounded-xl border border-[#1C2124]/20 px-3.5 py-2 text-sm disabled:bg-[#F3F4F6]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!canManage}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1C2124] px-4 py-2 text-xs font-bold text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-45"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save AI Assistant Settings</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
