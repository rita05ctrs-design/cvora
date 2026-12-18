import type { NextRequest } from "next/server";
import { findBrowserExecutable, generateCvPdfBuffer } from "@/lib/server/pdf";
import { normalizeCvDocument } from "@/lib/storage/cvStore";
import type { CvDocument } from "@/types/cv";

function sanitizeFilename(input: string): string {
  return (
    input
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 64) || "CV_CVORA"
  );
}

export async function POST(request: NextRequest) {
  let payload: { cv?: Partial<CvDocument> };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  if (!payload.cv || typeof payload.cv !== "object") {
    return Response.json({ error: "MISSING_CV" }, { status: 400 });
  }

  if (!findBrowserExecutable()) {
    return Response.json(
      {
        error: "BROWSER_NOT_FOUND",
        message: "No Chromium/Edge browser detected for server-side PDF rendering. Use browser print fallback.",
      },
      { status: 503 }
    );
  }

  const cv = normalizeCvDocument(payload.cv);
  const host = request.headers.get("host") || "127.0.0.1:3000";
  const proto = request.headers.get("x-forwarded-proto") || "http";
  // Prefer localhost loopback for internal Playwright render to avoid proxy issues
  const portMatch = host.match(/:(\d+)$/);
  const internalOrigin =
    host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? `http://127.0.0.1:${portMatch ? portMatch[1] : "3000"}`
      : `${proto}://${host}`;

  try {
    const pdfBuffer = await generateCvPdfBuffer(cv, internalOrigin);
    const fullName = `${cv.personal.firstName}_${cv.personal.lastName}`.trim();
    const safeName = sanitizeFilename(
      fullName && fullName !== "_" ? `CV_${fullName}` : cv.title || "CV_CVORA"
    );

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "PDF_GENERATION_FAILED";
    return Response.json({ error: "PDF_FAILED", message: msg }, { status: 500 });
  }
}
