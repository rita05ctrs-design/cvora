import type { CvDocument, SupportedLocale } from "@/types/cv";

export type AiActionType =
  | "proofread"
  | "improve"
  | "rewrite_experience"
  | "generate_summary"
  | "suggest_skills"
  | "beginner_help"
  | "adapt_job"
  | "audit_gaps"
  | "translate_cv";

export interface AiConfigStatus {
  configured: boolean;
  provider: string | null;
  model: string | null;
}

export interface AiAssistResult {
  suggestion: string;
  explanation: string;
  highlights: string[];
  translatedFields?: {
    jobTitle?: string;
    summary?: string;
    experiences?: { id: string; role: string; description: string }[];
    education?: { id: string; degree: string; details: string }[];
    projects?: { id: string; name: string; role: string; description: string }[];
  };
}

export function getAiConfig(): AiConfigStatus & {
  apiKey: string;
  baseUrl: string;
} {
  const provider = (process.env.AI_PROVIDER || "").trim().toLowerCase();
  const apiKey = (process.env.AI_API_KEY || "").trim();
  const model = (process.env.AI_MODEL || "").trim();
  const baseUrl = (process.env.AI_BASE_URL || "").trim();

  // OpenAI-compatible local endpoints (e.g. Ollama) may work with baseUrl + model and optional key
  if (provider === "openai-compatible" && baseUrl && model) {
    return { configured: true, provider, model, apiKey, baseUrl };
  }

  if (apiKey) {
    const resolvedProvider = provider || "openai";
    const resolvedModel =
      model ||
      (resolvedProvider === "anthropic"
        ? "claude-3-5-sonnet-latest"
        : resolvedProvider === "gemini"
          ? "gemini-2.5-flash"
          : "gpt-4o-mini");
    return {
      configured: true,
      provider: resolvedProvider,
      model: resolvedModel,
      apiKey,
      baseUrl,
    };
  }

  return {
    configured: false,
    provider: null,
    model: null,
    apiKey: "",
    baseUrl: "",
  };
}

const LANGUAGE_LABELS: Record<SupportedLocale, string> = {
  fr: "French",
  en: "English",
  de: "German",
  lb: "Luxembourgish",
};

function buildSystemPrompt(locale: SupportedLocale, action: AiActionType): string {
  const langName = LANGUAGE_LABELS[locale] ?? "French";
  const baseRules = `You are CVORA's honest, expert career and resume writing assistant.
STRICT NON-NEGOTIABLE RULES:
1. NEVER invent, exaggerate, or fabricate diplomas, employers, dates, metrics, certifications, or skills that the user did not explicitly provide.
2. Stay 100% faithful to the user's real facts while elevating clarity, active verbs, conciseness, and professional tone.
3. Respond in ${langName}.
4. Always return a valid JSON object matching this exact schema (no markdown fences):
{
  "suggestion": "The improved text or actionable advice ready to copy/apply",
  "explanation": "Clear explanation of WHY this version is stronger for recruiters",
  "highlights": ["Short key point 1", "Short key point 2"]
}`;

  if (action === "translate_cv") {
    return `You are a professional resume translator.
Translate the provided CV fields faithfully into ${langName} without inventing or omitting any factual information.
Return ONLY valid JSON matching:
{
  "suggestion": "Brief summary of translation completed",
  "explanation": "Notes on terminology localization",
  "highlights": ["Preserved factual accuracy"],
  "translatedFields": {
    "jobTitle": "...",
    "summary": "...",
    "experiences": [{ "id": "...", "role": "...", "description": "..." }],
    "education": [{ "id": "...", "degree": "...", "details": "..." }],
    "projects": [{ "id": "...", "name": "...", "role": "...", "description": "..." }]
  }
}`;
  }

  return baseRules;
}

function buildUserPrompt(params: {
  action: AiActionType;
  inputText: string;
  targetJob?: string;
  cv?: CvDocument;
  targetLocale?: SupportedLocale;
}): string {
  const cvDigest = params.cv
    ? JSON.stringify({
        jobTitle: params.cv.personal.jobTitle,
        summary: params.cv.summary,
        experience: params.cv.experience.map((e) => ({
          id: e.id,
          role: e.role,
          company: e.company,
          startDate: e.startDate,
          endDate: e.current ? "present" : e.endDate,
          description: e.description,
        })),
        education: params.cv.education.map((e) => ({
          id: e.id,
          degree: e.degree,
          school: e.school,
          details: e.details,
        })),
        skills: params.cv.skills.map((s) => s.name),
        languages: params.cv.languages.map((l) => `${l.language} (${l.level})`),
        projects: params.cv.projects.map((p) => ({
          id: p.id,
          name: p.name,
          role: p.role,
          description: p.description,
        })),
      })
    : "{}";

  switch (params.action) {
    case "proofread":
      return `Fix spelling, grammar, and punctuation while keeping the user's exact meaning:\n\n${params.inputText}`;
    case "improve":
      return `Improve the clarity and professional wording without adding any invented facts:\n\n${params.inputText}`;
    case "rewrite_experience":
      return `Rewrite this work experience description into crisp, recruiter-ready bullet points faithful to the user's actual duties (do not invent numbers or achievements not stated):\n\n${params.inputText}\n\nTarget role context: ${params.targetJob || "General"}`;
    case "generate_summary":
      return `Draft a concise 3-line professional summary grounded ONLY in the following real CV data and target role (${params.targetJob || "not specified"}):\n${cvDigest}\nAdditional notes: ${params.inputText}`;
    case "suggest_skills":
      return `Based ONLY on this real CV background and target role (${params.targetJob || "general"}), suggest genuinely relevant skills the candidate may already have from their studies/experience and should verify before adding:\n${cvDigest}\nNotes: ${params.inputText}`;
    case "beginner_help":
      return `Help this entry-level / no-experience candidate present their real education, projects, and qualities professionally without inventing work history:\n${cvDigest}\nCandidate notes: ${params.inputText}\nTarget role: ${params.targetJob || ""}`;
    case "adapt_job":
      return `Suggest honest adaptations to align this CV better with the target role "${params.targetJob || ""}" without fabricating experience:\nCV:\n${cvDigest}\nJob details / notes:\n${params.inputText}`;
    case "audit_gaps":
      return `Audit this CV for missing essential information, clarity issues, or weak spots, and give concrete prioritized fixes:\n${cvDigest}`;
    case "translate_cv":
      return `Translate the following CV fields into ${LANGUAGE_LABELS[params.targetLocale ?? "en"]}:\n${cvDigest}`;
  }
}

function extractJsonObject(raw: string): AiAssistResult {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned) as Partial<AiAssistResult>;
    return {
      suggestion: typeof parsed.suggestion === "string" ? parsed.suggestion : cleaned,
      explanation: typeof parsed.explanation === "string" ? parsed.explanation : "",
      highlights: Array.isArray(parsed.highlights)
        ? parsed.highlights.filter((h): h is string => typeof h === "string")
        : [],
      translatedFields: parsed.translatedFields,
    };
  } catch {
    return {
      suggestion: cleaned,
      explanation: "",
      highlights: [],
    };
  }
}

async function fetchGeminiWithFallback(
  apiKey: string,
  model: string,
  baseUrl: string,
  payload: unknown
): Promise<string> {
  const buildUrl = (m: string) =>
    baseUrl ||
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.replace(/^models\//, ""))}:generateContent`;

  let res = await fetch(`${buildUrl(model)}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.status === 404 && !baseUrl) {
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (listRes.ok) {
      const listData = (await listRes.json()) as {
        models?: { name?: string; supportedGenerationMethods?: string[] }[];
      };
      const candidates = (listData.models || []).filter(
        (m) =>
          m.name &&
          m.name.includes("gemini") &&
          !/(image|tts|audio|video|embedding|robotics|computer-use|aqa)/i.test(m.name) &&
          m.supportedGenerationMethods?.includes("generateContent")
      );
      const preferred =
        candidates.find((m) => /gemini-2\.5-flash$/i.test(m.name!)) ??
        candidates.find((m) => /gemini-2\.0-flash$/i.test(m.name!)) ??
        candidates.find((m) => /gemini-1\.5-flash/i.test(m.name!)) ??
        candidates.find((m) => m.name!.includes("flash")) ??
        candidates[0];
      if (preferred?.name) {
        res = await fetch(`${buildUrl(preferred.name)}?key=${encodeURIComponent(apiKey)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
    }
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`AI provider error (${res.status}): ${errText.slice(0, 140)}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export async function runServerAiAssist(params: {
  action: AiActionType;
  locale: SupportedLocale;
  targetLocale?: SupportedLocale;
  inputText: string;
  targetJob?: string;
  cv?: CvDocument;
}): Promise<AiAssistResult> {
  const cfg = getAiConfig();
  if (!cfg.configured || !cfg.provider || !cfg.model) {
    throw new Error("AI_NOT_CONFIGURED");
  }

  const responseLocale = params.action === "translate_cv" && params.targetLocale ? params.targetLocale : params.locale;
  const systemPrompt = buildSystemPrompt(responseLocale, params.action);
  const userPrompt = buildUserPrompt(params);

  if (cfg.provider === "anthropic") {
    const res = await fetch(cfg.baseUrl || "https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 1600,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) {
      throw new Error(`AI provider error (${res.status})`);
    }
    const data = (await res.json()) as { content?: { text?: string }[] };
    const text = data.content?.[0]?.text || "";
    return extractJsonObject(text);
  }

  if (cfg.provider === "gemini") {
    const text = await fetchGeminiWithFallback(cfg.apiKey, cfg.model, cfg.baseUrl, {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    return extractJsonObject(text);
  }

  // OpenAI or OpenAI-compatible (OpenRouter, Groq, Mistral, Ollama /v1)
  const endpointBase = (cfg.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (cfg.apiKey) headers["Authorization"] = `Bearer ${cfg.apiKey}`;

  const res = await fetch(`${endpointBase}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`AI provider error (${res.status})`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content || "";
  return extractJsonObject(text);
}

export interface ExpressComposeInput {
  locale: SupportedLocale;
  sectorName: string;
  role: string;
  level: string;
  tone: string;
  degree?: string;
  school?: string;
  company?: string;
  selectedBullets: string[];
  selectedSkills: string[];
  languages: { language: string; level: string }[];
  interests: string[];
  extraNotes?: string;
}

export interface ExpressComposeOutput {
  summary: string;
  refinedBullets: string[];
  headline: string;
}

export async function composeCvWithAi(input: ExpressComposeInput): Promise<ExpressComposeOutput> {
  const cfg = getAiConfig();
  if (!cfg.configured || !cfg.provider || !cfg.model) {
    throw new Error("AI_NOT_CONFIGURED");
  }

  const langName = LANGUAGE_LABELS[input.locale] ?? "French";
  const systemPrompt = `You are CVORA's senior career editor. Compose bespoke, concise, premium-quality resume copy in ${langName}.
STRICT NON-NEGOTIABLE RULES:
1. NEVER invent employers, degrees, dates, certifications, metrics, or skills not provided by the user.
2. Elevate ONLY the user's selected missions and background into crisp, authentic, recruiter-ready phrasing.
3. Return ONLY valid JSON (no markdown fences):
{
  "headline": "Clean target job title",
  "summary": "A 3-line executive-quality professional summary strictly grounded in the user's selections",
  "refinedBullets": ["Crisp bullet 1", "Crisp bullet 2", "..."]
}`;

  const userPrompt = `Compose tailored CV copy from ONLY these real user selections:
${JSON.stringify(input, null, 2)}`;

  let rawText = "";
  if (cfg.provider === "anthropic") {
    const res = await fetch(cfg.baseUrl || "https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 1200,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`AI provider error (${res.status})`);
    const data = (await res.json()) as { content?: { text?: string }[] };
    rawText = data.content?.[0]?.text || "";
  } else if (cfg.provider === "gemini") {
    rawText = await fetchGeminiWithFallback(cfg.apiKey, cfg.model, cfg.baseUrl, {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
  } else {
    const endpointBase = (cfg.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (cfg.apiKey) headers["Authorization"] = `Bearer ${cfg.apiKey}`;
    const res = await fetch(`${endpointBase}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.35,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`AI provider error (${res.status})`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    rawText = data.choices?.[0]?.message?.content || "";
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned) as Partial<ExpressComposeOutput>;
  return {
    headline: typeof parsed.headline === "string" && parsed.headline.trim() ? parsed.headline.trim() : input.role,
    summary: typeof parsed.summary === "string" ? parsed.summary.trim() : "",
    refinedBullets: Array.isArray(parsed.refinedBullets)
      ? parsed.refinedBullets.filter((b): b is string => typeof b === "string" && b.trim().length > 0)
      : input.selectedBullets,
  };
}
