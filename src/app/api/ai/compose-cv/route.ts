import { z } from "zod";
import { composeCvWithAi, getAiConfig } from "@/lib/server/ai";
import type { SupportedLocale } from "@/types/cv";

const composeSchema = z.object({
  locale: z.enum(["fr", "en", "de", "lb"]).default("fr"),
  sectorName: z.string().max(120).default(""),
  role: z.string().max(120).default(""),
  level: z.string().max(40).default("junior"),
  tone: z.string().max(40).default("balanced"),
  degree: z.string().max(160).optional(),
  school: z.string().max(160).optional(),
  company: z.string().max(160).optional(),
  selectedBullets: z.array(z.string().max(400)).max(20).default([]),
  selectedSkills: z.array(z.string().max(80)).max(30).default([]),
  languages: z
    .array(z.object({ language: z.string().max(60), level: z.string().max(20) }))
    .max(10)
    .default([]),
  interests: z.array(z.string().max(80)).max(15).default([]),
  extraNotes: z.string().max(1500).optional(),
});

export async function POST(request: Request) {
  const cfg = getAiConfig();
  if (!cfg.configured) {
    return Response.json(
      {
        error: "AI_NOT_CONFIGURED",
        message: "No AI provider configured on server.",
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

  const parsed = composeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "VALIDATION_ERROR", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await composeCvWithAi({
      ...parsed.data,
      locale: parsed.data.locale as SupportedLocale,
    });
    return Response.json({ ok: true, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI_COMPOSE_FAILED";
    return Response.json({ error: "AI_COMPOSE_FAILED", message }, { status: 502 });
  }
}
