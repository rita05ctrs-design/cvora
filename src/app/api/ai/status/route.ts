import { getAiConfig } from "@/lib/server/ai";

export async function GET() {
  const cfg = getAiConfig();
  return Response.json({
    configured: cfg.configured,
    provider: cfg.provider,
    model: cfg.model,
  });
}
