import { z } from "zod";
import { getAiConfig, runServerAiAssist, type AiActionType } from "@/lib/server/ai";
import type { CvDocument, SupportedLocale } from "@/types/cv";

const assistSchema = z.object({
  action: z.enum([
    "proofread",
    "improve",
    "rewrite_experience",
    "generate_summary",
    "suggest_skills",
    "beginner_help",
    "adapt_job",
    "audit_gaps",
    "translate_cv",
  ]),
  locale: z.enum(["fr", "en", "de", "lb"]).default("fr"),
  targetLocale: z.enum(["fr", "en", "de", "lb"]).optional(),
  inputText: z.string().max(12000).default(""),
  targetJob: z.string().max(200).optional(),
  cv: z.unknown().optional(),
});

export async function POST(request: Request) {
  const cfg = getAiConfig();
  if (!cfg.configured) {
    return Response.json(
      {
        error: "AI_NOT_CONFIGURED",
        message:
          "No AI provider is configured on the server. Set AI_PROVIDER, AI_API_KEY, and AI_MODEL in server environment variables.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = assistSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "VALIDATION_ERROR", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await runServerAiAssist({
      action: parsed.data.action as AiActionType,
      locale: parsed.data.locale as SupportedLocale,
      targetLocale: parsed.data.targetLocale as SupportedLocale | undefined,
      inputText: parsed.data.inputText,
      targetJob: parsed.data.targetJob,
      cv: parsed.data.cv as CvDocument | undefined,
    });
    return Response.json({ ok: true, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI_ERROR";
    return Response.json({ error: "AI_REQUEST_FAILED", message }, { status: 502 });
  }
}
