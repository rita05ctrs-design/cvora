import { getAuthenticatedUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM cvs WHERE id = ? AND user_id = ?").run(id, user.id);
  return Response.json({ ok: true });
}
