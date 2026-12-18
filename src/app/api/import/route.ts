import { parseRawTextToCv } from "@/lib/analysis/cvParser";
import { normalizeCvDocument } from "@/lib/storage/cvStore";
import { createId, type CvDocument } from "@/types/cv";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "MISSING_FILE" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return Response.json({ error: "FILE_TOO_LARGE" }, { status: 413 });
    }

    const name = file.name || "cv.txt";
    const lower = name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (lower.endsWith(".json")) {
      const parsed = JSON.parse(buffer.toString("utf8")) as Partial<CvDocument> | { cvs?: Partial<CvDocument>[] };
      const firstDoc = "cvs" in parsed && Array.isArray(parsed.cvs) ? parsed.cvs[0] : (parsed as Partial<CvDocument>);
      if (!firstDoc || typeof firstDoc !== "object") {
        return Response.json({ error: "INVALID_JSON_BACKUP" }, { status: 400 });
      }
      const doc = normalizeCvDocument({
        ...firstDoc,
        id: createId("cv"),
        updatedAt: new Date().toISOString(),
      });
      return Response.json({
        ok: true,
        sourceType: "json",
        result: {
          document: doc,
          rawTextLength: buffer.length,
          warnings: [],
          extractedCounts: {
            experience: doc.experience.length,
            education: doc.education.length,
            skills: doc.skills.length,
            languages: doc.languages.length,
          },
        },
      });
    }

    let rawText = "";
    let sourceType = "txt";

    if (lower.endsWith(".pdf")) {
      sourceType = "pdf";
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
      const { text } = await extractText(pdf, { mergePages: true });
      rawText = Array.isArray(text) ? text.join("\n") : String(text || "");
    } else if (lower.endsWith(".docx")) {
      sourceType = "docx";
      const mammoth = await import("mammoth");
      const extracted = await mammoth.extractRawText({ buffer });
      rawText = extracted.value || "";
    } else if (lower.endsWith(".txt") || lower.endsWith(".md")) {
      sourceType = "txt";
      rawText = buffer.toString("utf8");
    } else {
      return Response.json({ error: "UNSUPPORTED_FORMAT" }, { status: 400 });
    }

    if (!rawText.trim()) {
      return Response.json(
        {
          error: "NO_TEXT_EXTRACTED",
          message: "No selectable text could be extracted (this PDF may be a scanned image).",
        },
        { status: 422 }
      );
    }

    const result = parseRawTextToCv(rawText, name);
    return Response.json({ ok: true, sourceType, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "IMPORT_FAILED";
    return Response.json({ error: "IMPORT_FAILED", message }, { status: 500 });
  }
}
