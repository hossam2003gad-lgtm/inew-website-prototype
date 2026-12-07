import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  FileText,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useAnalytics } from "../../context/AnalyticsContext";
import { useCms } from "../../context/CmsContext";
import { useI18n } from "../../context/I18nContext";
import { useRouter } from "../../context/RouterContext";
import { askInewAssistant } from "../../utils/inewAssistant";

interface UiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
  matchedFiles?: string[];
  suggestedLinks?: Array<{ label: string; to: string }>;
}

const STARTER_PROMPTS_EN = [
  "How many states endorsed the Declaration?",
  "What are the latest Q2 2026 Monitor statistics?",
  "Check Palestine or Ukraine status",
  "How can our NGO join INEW?",
];

const STARTER_PROMPTS_AR = [
  "كم دولة أيدت الإعلان السياسي حتى الآن؟",
  "ما أحدث إحصائيات مرصد الأسلحة المتفجرة؟",
  "ما موقف فلسطين أو أيرلندا؟",
  "كيف تنضم منظمتنا إلى شبكة INEW؟",
];

export function InewChatbotWidget() {
  const { cmsState, addKnowledgeFile, deleteKnowledgeFile } = useCms();
  const { trackEvent } = useAnalytics();
  const { locale, isRtl } = useI18n();
  const { navigate } = useRouter();
  const prefersReduced = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiChatMessage[]>(() => [
    {
      id: "welcome-1",
      role: "assistant",
      provider: "INEW Knowledge Base",
      content: isRtl
        ? "مرحباً! أنا المساعد الذكي لشبكة INEW. أجيبك بالاعتماد على ملفات المنظمة المرفقة وبيانات 194 دولة ومرصد الأسلحة المتفجرة. يمكنك أيضاً إرفاق ملفات جديدة هنا مباشرة."
        : "Hello! I am the INEW AI Assistant, grounded in INEW's attached documents, 194-state data, and Explosive Weapons Monitor figures. You can also attach extra files below.",
      matchedFiles: cmsState.knowledgeFiles.slice(0, 2).map((f) => f.filename),
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: UiChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);
    trackEvent("chatbot_query", { label: trimmed.slice(0, 80) });
    window.setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    const res = await askInewAssistant(
      trimmed,
      nextHistory.map((m) => ({ role: m.role, content: m.content })),
      cmsState,
      locale
    );

    const botMsg: UiChatMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: res.text,
      provider: res.provider,
      matchedFiles: res.matchedFiles,
      suggestedLinks: res.suggestedLinks,
    };
    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
    window.setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
  };

  const handleAttachFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rawText = await file.text();
    const docId = `doc-${Date.now()}`;
    addKnowledgeFile({
      id: docId,
      filename: file.name,
      title: file.name.replace(/\.[^.]+$/, ""),
      category: "Uploaded Briefing",
      content: rawText.slice(0, 20000),
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString().slice(0, 10),
      uploadedBy: "Chat Attachment",
    });
    e.target.value = "";
  };

  const starters = isRtl ? STARTER_PROMPTS_AR : STARTER_PROMPTS_EN;

  const renderInlineBold = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <span key={idx}>{part}</span>
      )
    );

  return (
    <div className="fixed bottom-20 md:bottom-5 end-4 md:end-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.section
            key="inew-chat-drawer"
            aria-label={isRtl ? "مساعد INEW الذكي" : "INEW AI Assistant"}
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, y: 20, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.95 }
            }
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            className="mb-3 flex h-[min(580px,calc(100dvh-6.5rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[28px] border border-[#1C2124]/18 bg-[#FAF8F4] shadow-floating"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 bg-[#1C2124] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FFD357] text-[#1C2124]">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-bold truncate">
                    <span>{isRtl ? "مساعد INEW الذكي" : "INEW AI Assistant"}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      {cmsState.aiSettings.providerMode === "auto_free"
                        ? "Free AI"
                        : cmsState.aiSettings.providerMode}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#D1D5DB] truncate">
                    {cmsState.knowledgeFiles.length}{" "}
                    {isRtl ? "ملفات مرفقة · 194 دولة" : "org files attached · 194 states"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowFiles((s) => !s)}
                  aria-pressed={showFiles}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    showFiles
                      ? "bg-[#FFD357] text-[#1C2124]"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isRtl ? "الملفات" : "Files"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={isRtl ? "إغلاق المحادثة" : "Close assistant"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Attached Organization Knowledge Files Panel */}
            <AnimatePresence initial={false}>
              {showFiles && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-[#1C2124]/12 bg-white"
                >
                  <div className="p-3.5 space-y-2.5 max-h-56 overflow-y-auto">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1C2124]">
                        {isRtl
                          ? "ملفات المنظمة المرفقة للمساعد"
                          : "Attached Organisation Knowledge Files"}
                      </span>
                      <label className="inline-flex items-center gap-1 rounded-full bg-[#1C2124] px-3 py-1 text-[11px] font-bold text-[#FFD357] cursor-pointer hover:bg-[#2C3236]">
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        <span>{isRtl ? "إرفاق ملف" : "Attach File"}</span>
                        <input
                          type="file"
                          accept=".txt,.md,.csv,.json"
                          onChange={handleAttachFile}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="space-y-1.5">
                      {cmsState.knowledgeFiles.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[#1C2124]/10 bg-[#FAF8F4] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                            <div className="min-w-0">
                              <div className="font-bold text-[#1C2124] truncate">
                                {doc.filename}
                              </div>
                              <div className="text-[10px] text-[#4B5358] truncate">
                                {doc.category} · {Math.max(1, Math.round(doc.sizeBytes / 1024))} KB
                              </div>
                            </div>
                          </div>
                          {!doc.id.startsWith("doc-inew-") &&
                            !doc.id.startsWith("doc-ewipa-") &&
                            !doc.id.startsWith("doc-ewm-") &&
                            !doc.id.startsWith("doc-membership-") && (
                              <button
                                type="button"
                                onClick={() => deleteKnowledgeFile(doc.id)}
                                aria-label={`Remove ${doc.filename}`}
                                className="text-[#B91C1C] hover:bg-red-50 p-1 rounded-full"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 portal-scroll">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-3xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#1C2124] text-[#FAF8F4]"
                        : "border border-[#1C2124]/10 bg-white text-[#1C2124] shadow-2xs"
                    }`}
                  >
                    {renderInlineBold(m.content)}

                    {m.suggestedLinks && m.suggestedLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.suggestedLinks.map((lnk) => (
                          <button
                            key={lnk.to}
                            type="button"
                            onClick={() => {
                              navigate(lnk.to);
                              setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#0369A1]/25 bg-[#E0F2FE]/60 px-2.5 py-1 text-[11px] font-bold text-[#075985] hover:bg-[#E0F2FE]"
                          >
                            <span>{lnk.label}</span>
                            <ArrowUpRight className="h-3 w-3 rtl-flip" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {m.role === "assistant" && (m.provider || m.matchedFiles?.length) && (
                    <div className="mt-1 px-2 text-[10px] text-[#4B5358]">
                      {m.provider}
                      {m.matchedFiles?.length ? ` · ${m.matchedFiles[0]}` : ""}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#1C2124]/10 bg-white px-3.5 py-2 text-xs text-[#4B5358]">
                  <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#D97706]" />
                  <span>{isRtl ? "جاري البحث في ملفات INEW..." : "Consulting INEW docs..."}</span>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Quick Starter Chips */}
            {messages.length <= 2 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-t border-[#1C2124]/10 bg-white/70 px-3 py-2">
                {starters.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="shrink-0 rounded-full border border-[#1C2124]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#1C2124] hover:bg-[#FFF6DC]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[#1C2124]/12 bg-white p-3"
            >
              <label htmlFor="inew-chatbot-input" className="sr-only">
                {isRtl ? "اكتب سؤالك هنا" : "Ask INEW assistant"}
              </label>
              <input
                id="inew-chatbot-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isRtl
                    ? "اسأل عن الدول أو الإعلان أو البيانات..."
                    : "Ask about states, Declaration, or data..."
                }
                className="flex-1 min-h-[42px] rounded-full border border-[#1C2124]/15 bg-[#FAF8F4] px-4 py-2 text-xs sm:text-sm text-[#1C2124] placeholder:text-[#4B5358] focus:bg-white"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label={isRtl ? "إرسال" : "Send"}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1C2124] text-[#FFD357] hover:bg-[#2C3236] disabled:opacity-40"
              >
                <Send className="h-4 w-4 rtl-flip" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-2.5 rounded-full border border-[#1C2124]/20 bg-[#1C2124] px-4 py-3 text-xs font-bold text-[#FFD357] shadow-floating hover:bg-[#2C3236] transition-transform active:scale-95"
      >
        <Bot className="h-4 w-4" aria-hidden="true" />
        <span>{isRtl ? "مساعد INEW الذكي" : "Ask INEW AI"}</span>
      </button>
    </div>
  );
}
