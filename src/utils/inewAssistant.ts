import type { CmsState } from "../types/cms";
import type { LocaleCode } from "../types/i18n";

export interface AssistantReply {
  text: string;
  provider: string;
  model?: string;
  matchedFiles: string[];
  suggestedLinks: Array<{ label: string; to: string }>;
}

function scoreKnowledgeDoc(query: string, content: string): number {
  const words = query
    .toLowerCase()
    .split(/[\s,.;:!?()]+/)
    .filter((w) => w.length >= 3);
  if (words.length === 0) return 1;
  const hay = content.toLowerCase();
  return words.reduce((sum, w) => (hay.includes(w) ? sum + 1 : sum), 0);
}

function buildGroundedContext(query: string, cms: CmsState): {
  contextText: string;
  matchedFiles: string[];
} {
  const endorsedCount = cms.countries.filter((c) => c.endorsed).length;
  const harmCount = cms.countries.filter((c) => c.harmRecorded).length;
  const qLower = query.toLowerCase();

  const mentionedCountries = cms.countries
    .filter(
      (c) =>
        qLower.includes(c.name.toLowerCase()) ||
        (c.atlasNames?.some((a) => qLower.includes(a.toLowerCase())) ?? false)
    )
    .slice(0, 5);

  const rankedDocs = [...cms.knowledgeFiles]
    .map((d) => ({ doc: d, score: scoreKnowledgeDoc(query, `${d.title} ${d.content}`) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const matchedFiles = rankedDocs.map((r) => r.doc.filename);

  const lines: string[] = [
    `Live INEW Website State (inew.org & explosiveweaponsmonitor.org):`,
    `- Endorsing States: ${endorsedCount} out of ${cms.countries.length} states.`,
    `- Monitor Figures (${cms.monitorFigures.periodLabel}): ${cms.monitorFigures.civilianCasualtiesStr} civilian fatalities, ${cms.monitorFigures.incidentsCount} incidents across ${cms.monitorFigures.harmCountriesCount} countries/territories, ${cms.monitorFigures.infrastructureIncidentsCount} infrastructure incidents.`,
    `- Member Organisations: ${cms.members.length} verified NGOs (hosted by Article 36).`,
    `- Official Social Accounts: X @explosiveweapon, Bluesky @explosiveweapon.bsky.social, LinkedIn company/explosiveweapon, Facebook INEWexplosiveweapons, Email info@inew.org.`,
    `- Countries with recorded harm in dataset: ${harmCount}.`,
  ];

  if (mentionedCountries.length > 0) {
    lines.push("Matched Country Records:");
    for (const c of mentionedCountries) {
      lines.push(
        `  * ${c.name}: endorsed=${c.endorsed ? `Yes (${c.endorsedDate || "2022-11"})` : "No"}; implementationSteps=${c.implementationSteps}; harmRecorded=${c.harmRecorded}; pop=${c.populationM}M; note="${c.implementationNote}"; members=[${c.membersActive.join(", ")}]`
      );
    }
  }

  if (cms.aiSettings.includeLiveCmsData) {
    const latestTop = cms.latestItems
      .filter((i) => i.status === "published")
      .slice(0, 5)
      .map((i) => `  * [${i.isoDate}] ${i.title} (${i.source})`)
      .join("\n");
    lines.push("Recent Published News & Statements:\n" + latestTop);
  }

  lines.push("Attached Organization Knowledge Documents:");
  for (const { doc } of rankedDocs) {
    lines.push(`--- FILE: ${doc.filename} (${doc.title}) ---\n${doc.content.slice(0, 1400)}`);
  }

  return { contextText: lines.join("\n"), matchedFiles };
}

function buildLocalFallbackReply(
  query: string,
  cms: CmsState,
  locale: LocaleCode,
  matchedFiles: string[]
): AssistantReply {
  const isAr = locale === "ar" || /[\u0600-\u06FF]/.test(query);
  const q = query.toLowerCase();
  const endorsedCount = cms.countries.filter((c) => c.endorsed).length;

  // Check for country match
  const countryHit = cms.countries.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      (c.atlasNames?.some((a) => q.includes(a.toLowerCase())) ?? false)
  );

  if (countryHit) {
    const text = isAr
      ? `بحسب بيانات الموقع المحدّثة:\n• **${countryHit.name}**: ${
          countryHit.endorsed
            ? `دولة مؤيدة للإعلان السياسي (${countryHit.endorsedDate || "نوفمبر 2022"})`
            : "لم تؤيد الإعلان السياسي بعد"
        }.\n• **خطوات التنفيذ**: ${countryHit.implementationNote}\n• **سجل الضرر المدني**: ${
          countryHit.harmRecorded ? countryHit.harmSummary : "لا حوادث محلية حديثة مسجلة"
        }.`
      : `Based on live INEW dataset:\n• **${countryHit.name}**: ${
          countryHit.endorsed
            ? `Endorsed the Political Declaration (${countryHit.endorsedDate || "2022-11"})`
            : "Has not yet endorsed the Political Declaration"
        }.\n• **Implementation**: ${countryHit.implementationNote}\n• **Monitor Harm Record**: ${
          countryHit.harmRecorded ? countryHit.harmSummary : "No recent domestic harm recorded"
        }.`;
    return {
      text,
      provider: "INEW Local Knowledge Engine",
      matchedFiles,
      suggestedLinks: [
        {
          label: isAr ? `فحص ${countryHit.name} على الكرة` : `Inspect ${countryHit.name} on Globe`,
          to: `/map?country=${encodeURIComponent(countryHit.name)}`,
        },
        {
          label: isAr ? "النداء البرلماني" : "Parliamentary Appeal",
          to: `/take-action/parliamentarian?country=${encodeURIComponent(countryHit.name)}`,
        },
      ],
    };
  }

  if (
    q.includes("join") ||
    q.includes("member") ||
    q.includes("عضوية") ||
    q.includes("انضم") ||
    q.includes("منظم")
  ) {
    return {
      text: isAr
        ? `تضم شبكة **INEW** حالياً **${cms.members.length} منظمة مجتمع مدني** وتستضيفها منظمة **Article 36**. العضوية مفتوحة مجاناً للمنظمات غير الحكومية بدون رسوم اشتراك عبر تأييد دعوة INEW والتوقيع على ميثاق العضوية أو التواصل عبر info@inew.org.`
        : `**INEW** unites **${cms.members.length} member NGOs** (hosted by **Article 36**). NGO membership has no joining or annual fee—organisations endorse the INEW Call to Action, agree to the Membership Pledge, and apply via Take Action or info@inew.org.`,
      provider: "INEW Local Knowledge Engine",
      matchedFiles,
      suggestedLinks: [
        { label: isAr ? "انضم إلى INEW" : "Join INEW", to: "/take-action/join" },
        { label: isAr ? "دليل الأعضاء (58)" : "58 Member Directory", to: "/about#members" },
      ],
    };
  }

  if (
    q.includes("stat") ||
    q.includes("data") ||
    q.includes("monitor") ||
    q.includes("number") ||
    q.includes("رقم") ||
    q.includes("إحصائ") ||
    q.includes("كم") ||
    q.includes("دول")
  ) {
    return {
      text: isAr
        ? `• **الدول المؤيدة للإعلان السياسي**: ${endorsedCount} دولة من أصل ${cms.countries.length} دولة.\n• **أحدث بيانات مرصد الأسلحة المتفجرة (${cms.monitorFigures.periodLabel})**: ${cms.monitorFigures.civilianCasualtiesStr} قتيل مدني في ${cms.monitorFigures.incidentsCount.toLocaleString()} حادثاً عبر ${cms.monitorFigures.harmCountriesCount} دولة ومنطقة، مع ${cms.monitorFigures.infrastructureIncidentsCount.toLocaleString()} حادثاً استهدف البنية التحتية المدنية.`
        : `• **Political Declaration Endorsements**: ${endorsedCount} of ${cms.countries.length} states.\n• **Latest EWM Figures (${cms.monitorFigures.periodLabel})**: ${cms.monitorFigures.civilianCasualtiesStr} reported civilian fatalities across ${cms.monitorFigures.incidentsCount.toLocaleString()} incidents in ${cms.monitorFigures.harmCountriesCount} countries/territories (${cms.monitorFigures.infrastructureIncidentsCount.toLocaleString()} critical infrastructure incidents).`,
      provider: "INEW Local Knowledge Engine",
      matchedFiles,
      suggestedLinks: [
        { label: isAr ? "الكرة الأرضية التفاعلية" : "Interactive 3D Globe", to: "/map" },
        { label: isAr ? "مركز المرصد" : "Monitor Hub", to: "/monitor" },
      ],
    };
  }

  // Search attached docs directly for relevant excerpt
  const bestDoc = [...cms.knowledgeFiles]
    .map((d) => ({ doc: d, score: scoreKnowledgeDoc(query, `${d.title} ${d.content}`) }))
    .sort((a, b) => b.score - a.score)[0]?.doc;

  const summaryText = isAr
    ? `مرحباً! أنا مساعد **INEW** المعتمد على ملفات الشبكة المرفقة (${cms.knowledgeFiles.length} ملفات) والبيانات الحية لـ **${endorsedCount} دولة مؤيدة**.\n\nمن أبرز ما ورد في ملف **${bestDoc?.filename ?? "INEW"}**:\n${bestDoc?.content.slice(0, 420) ?? ""}...\n\nيمكنك سؤالي عن أي دولة (مثل فلسطين أو أيرلندا أو أوكرانيا)، أو الإعلان السياسي، أو إحصاءات المرصد، أو كيفية الانضمام أو تعديل البيانات.`
    : `Hello! I am the **INEW Assistant**, grounded in ${cms.knowledgeFiles.length} attached organisation documents and live data for **${endorsedCount} endorsing states**.\n\nRelevant excerpt from **${bestDoc?.filename ?? "INEW docs"}**:\n${bestDoc?.content.slice(0, 420) ?? ""}...\n\nAsk me about any country's Declaration status, EWM 2025/2026 harm data, the 6 Commitment Areas, or how to attach files and update the 3D Globe.`;

  return {
    text: summaryText,
    provider: "INEW Local Knowledge Engine",
    matchedFiles,
    suggestedLinks: [
      { label: isAr ? "الإعلان السياسي" : "Political Declaration", to: "/declaration" },
      { label: isAr ? "الأحدث والتواصل" : "Latest & Social Hub", to: "/latest" },
    ],
  };
}

export async function askInewAssistant(
  question: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  cms: CmsState,
  locale: LocaleCode
): Promise<AssistantReply> {
  const { contextText, matchedFiles } = buildGroundedContext(question, cms);
  const customSys = cms.aiSettings.systemPromptOverride.trim();
  const isAr = locale === "ar" || /[\u0600-\u06FF]/.test(question);

  const systemPrompt = `${
    customSys ||
    "You are the official bilingual (English/Arabic) AI assistant for INEW (International Network on Explosive Weapons, inew.org) and Explosive Weapons Monitor."
  }
Answer accurately, concisely, and empathetically based ONLY on the verified INEW facts and attached organisation knowledge files below. Reply in ${
    isAr ? "Arabic" : "the user's language"
  }. Never invent URLs or statistics. Mention relevant attached filenames when helpful.

${contextText}`;

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history.slice(-6),
    { role: "user" as const, content: question },
  ];

  // Try Vercel serverless /api/chat cascade when deployed (skip on static localhost preview to avoid 404 noise)
  const isLocalStaticPreview =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    window.location.port !== "3000";

  if (!isLocalStaticPreview) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (cms.aiSettings.apiKey.trim()) {
        headers["x-user-api-key"] = cms.aiSettings.apiKey.trim();
      }
      const res = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages,
          providerMode: cms.aiSettings.providerMode,
          customModel: cms.aiSettings.customModel,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok?: boolean;
          reply?: string;
          provider?: string;
          model?: string;
        };
        if (data.ok && data.reply) {
          return {
            text: data.reply,
            provider: data.provider || "Free Cloud LLM",
            model: data.model,
            matchedFiles,
            suggestedLinks: [],
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  return buildLocalFallbackReply(question, cms, locale, matchedFiles);
}
