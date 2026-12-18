import { cookies } from "next/headers";
import { z } from "zod";
import { createId } from "@/types/cv";
import { getDb } from "@/lib/server/db";
import { createSessionToken, hashPassword, SESSION_COOKIE_NAME } from "@/lib/server/auth";

const registerSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(100),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "VALIDATION_ERROR", details: parsed.error.flatten() }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const name = parsed.data.name.trim();
  const db = getDb();

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return Response.json({ error: "EMAIL_EXISTS" }, { status: 409 });
  }

  const userId = createId("usr");
  const passwordHash = hashPassword(parsed.data.password);
  const createdAt = new Date().toISOString();

  db.prepare(
    "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(userId, email, name, passwordHash, createdAt);

  const token = createSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return Response.json({ user: { id: userId, email, name } }, { status: 201 });
}
