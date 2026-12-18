import { cookies } from "next/headers";
import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { createSessionToken, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/server/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const db = getDb();
  const row = db
    .prepare("SELECT id, email, name, password_hash FROM users WHERE email = ?")
    .get(email);

  if (!row || !verifyPassword(parsed.data.password, String(row.password_hash))) {
    return Response.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
  }

  const token = createSessionToken(String(row.id));
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return Response.json({
    user: {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
    },
  });
}
