import { getAuthenticatedUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { normalizeCvDocument } from "@/lib/storage/cvStore";
import type { CvDocument } from "@/types/cv";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const db = getDb();
  const rows = db
    .prepare("SELECT data_json FROM cvs WHERE user_id = ? ORDER BY updated_at DESC")
    .all(user.id);
  const cvs = rows
    .map((r) => {
      try {
        return normalizeCvDocument(JSON.parse(String(r.data_json)) as Partial<CvDocument>);
      } catch {
        return null;
      }
    })
    .filter((item): item is CvDocument => item !== null);
  return Response.json({ cvs });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  let body: { cv?: Partial<CvDocument> };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }
  if (!body.cv || typeof body.cv !== "object") {
    return Response.json({ error: "MISSING_CV" }, { status: 400 });
  }
  const normalized = normalizeCvDocument(body.cv);
  const db = getDb();
  const existing = db.prepare("SELECT user_id FROM cvs WHERE id = ?").get(normalized.id);
  if (existing && String(existing.user_id) !== user.id) {
    return Response.json({ error: "FORBIDDEN" }, { status: 403 });
  }
  const now = new Date().toISOString();
  const toSave = { ...normalized, updatedAt: now };
  if (existing) {
    db.prepare(
      "UPDATE cvs SET title = ?, data_json = ?, updated_at = ? WHERE id = ? AND user_id = ?"
    ).run(toSave.title, JSON.stringify(toSave), now, toSave.id, user.id);
  } else {
    db.prepare(
      "INSERT INTO cvs (id, user_id, title, data_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(toSave.id, user.id, toSave.title, JSON.stringify(toSave), toSave.createdAt, now);
  }
  return Response.json({ ok: true, cv: toSave });
}
