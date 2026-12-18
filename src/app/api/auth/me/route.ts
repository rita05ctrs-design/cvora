import { getAuthenticatedUser } from "@/lib/server/auth";

export async function GET() {
  const user = await getAuthenticatedUser();
  return Response.json({ user });
}
