interface VercelLikeRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (data: unknown) => void;
  end: () => void;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ProviderAttemptResult {
  ok: boolean;
  reply?: string;
  provider?: string;
  model?: string;
  status?: number;
}

const PROVIDER_TIMEOUT_MS = 6500;
const KEYLESS_TIMEOUT_MS = 9500;

function pickKey(envName: string, headerVal?: string): string {
  const candidate = (headerVal || process.env[envName] || "").trim();
  if (!candidate) return "";
  const first = candidate.split(/[\r\n,;]+/)[0] ?? "";
  return first.replace(/^Bearer\s+/i, "").replace(/^['"]|['"]$/g, "").trim();
}

async function callOpenAiCompatible(
  url: string,
  apiKey: string | null,
  model: string,
  messages: ChatMessage[],
  providerLabel: string,
  timeoutMs = PROVIDER_TIMEOUT_MS
): Promise<ProviderAttemptResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.35,
        max_tokens: 700,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, status: res.status, provider: providerLabel };
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = json.choices?.[0]?.message?.content?.trim();
    if (!reply || /reached its budget/i.test(reply)) {
      return { ok: false, provider: providerLabel };
    }
    return { ok: true, reply, provider: providerLabel, model };
  } catch {
    return { ok: false, provider: providerLabel };
  } finally {
    clearTimeout(timer);
  }
}

async function callPollinationsGet(
  messages: ChatMessage[]
): Promise<ProviderAttemptResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KEYLESS_TIMEOUT_MS);
  try {
    const systemPrompt = messages.find((m) => m.role === "system")?.content ?? "";
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
    const prompt = `${systemPrompt.slice(0, 1400)}\n\nUser Question: ${lastUser}`;
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return { ok: false, provider: "Pollinations Free" };
    const text = (await res.text()).trim();
    if (!text || /reached its budget/i.test(text) || text.length < 4) {
      return { ok: false, provider: "Pollinations Free" };
    }
    return {
      ok: true,
      reply: text,
      provider: "Pollinations Free",
      model: "pollinations-text",
    };
  } catch {
    return { ok: false, provider: "Pollinations Free" };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) as {
      messages?: ChatMessage[];
      providerMode?: string;
      customModel?: string;
    };
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    if (messages.length === 0) {
      return res.status(400).json({ error: "Messages array required" });
    }

    const mode = body?.providerMode || "auto_free";
    const userKeyHeader =
      typeof req.headers["x-user-api-key"] === "string"
        ? req.headers["x-user-api-key"]
        : undefined;

    const candidates: Array<() => Promise<ProviderAttemptResult>> = [];

    const deepseekKey = pickKey(
      "DEEPSEEK_API_KEY",
      mode === "deepseek" ? userKeyHeader : undefined
    );
    const zhipuKey = pickKey(
      "ZHIPU_API_KEY",
      mode === "zhipu_glm" ? userKeyHeader : undefined
    );
    const qwenKey = pickKey(
      "DASHSCOPE_API_KEY",
      mode === "qwen_dashscope" ? userKeyHeader : undefined
    );
    const siliconKey = pickKey(
      "SILICONFLOW_API_KEY",
      mode === "siliconflow" ? userKeyHeader : undefined
    );
    const groqKey = pickKey("GROQ_API_KEY", mode === "groq" ? userKeyHeader : undefined);
    const geminiKey = pickKey(
      "GEMINI_API_KEY",
      mode === "gemini" ? userKeyHeader : undefined
    );

    if (mode === "deepseek" && deepseekKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://api.deepseek.com/chat/completions",
          deepseekKey,
          body.customModel || "deepseek-chat",
          messages,
          "DeepSeek"
        )
      );
    } else if (mode === "zhipu_glm" && zhipuKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://open.bigmodel.cn/api/paas/v4/chat/completions",
          zhipuKey,
          body.customModel || "glm-4-flash",
          messages,
          "Zhipu GLM-4-Flash (Free)"
        )
      );
    } else if (mode === "qwen_dashscope" && qwenKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
          qwenKey,
          body.customModel || "qwen-plus",
          messages,
          "Alibaba Qwen"
        )
      );
    } else if (mode === "siliconflow" && siliconKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://api.siliconflow.cn/v1/chat/completions",
          siliconKey,
          body.customModel || "Qwen/Qwen2.5-7B-Instruct",
          messages,
          "SiliconFlow (Qwen Free)"
        )
      );
    } else if (mode === "groq" && groqKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://api.groq.com/openai/v1/chat/completions",
          groqKey,
          body.customModel || "llama-3.3-70b-versatile",
          messages,
          "Groq"
        )
      );
    } else if (mode === "gemini" && geminiKey) {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
          geminiKey,
          body.customModel || "gemini-2.5-flash",
          messages,
          "Google Gemini"
        )
      );
    } else {
      if (zhipuKey) {
        candidates.push(() =>
          callOpenAiCompatible(
            "https://open.bigmodel.cn/api/paas/v4/chat/completions",
            zhipuKey,
            "glm-4-flash",
            messages,
            "Zhipu GLM-4-Flash"
          )
        );
      }
      if (deepseekKey) {
        candidates.push(() =>
          callOpenAiCompatible(
            "https://api.deepseek.com/chat/completions",
            deepseekKey,
            "deepseek-chat",
            messages,
            "DeepSeek"
          )
        );
      }
      if (siliconKey) {
        candidates.push(() =>
          callOpenAiCompatible(
            "https://api.siliconflow.cn/v1/chat/completions",
            siliconKey,
            "Qwen/Qwen2.5-7B-Instruct",
            messages,
            "SiliconFlow Qwen"
          )
        );
      }
      if (groqKey) {
        candidates.push(() =>
          callOpenAiCompatible(
            "https://api.groq.com/openai/v1/chat/completions",
            groqKey,
            "llama-3.3-70b-versatile",
            messages,
            "Groq"
          )
        );
      }
      if (geminiKey) {
        candidates.push(() =>
          callOpenAiCompatible(
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            geminiKey,
            "gemini-2.5-flash",
            messages,
            "Google Gemini"
          )
        );
      }
    }

    // Verified Keyless Free Gateways (zero API key required)
    if (mode !== "pollinations_free") {
      candidates.push(() =>
        callOpenAiCompatible(
          "https://api.kilo.ai/api/gateway/chat/completions",
          null,
          "kilo-auto/free",
          messages,
          "Kilo Free Gateway",
          KEYLESS_TIMEOUT_MS
        )
      );
    }
    candidates.push(() => callPollinationsGet(messages));

    const start = Date.now();
    for (const attempt of candidates) {
      if (Date.now() - start > 18500) break;
      const result = await attempt();
      if (result.ok && result.reply) {
        return res.status(200).json(result);
      }
    }

    return res.status(200).json({
      ok: false,
      provider: "offline-rag",
      reply: "",
    });
  } catch {
    return res.status(200).json({ ok: false, provider: "offline-rag", reply: "" });
  }
}
