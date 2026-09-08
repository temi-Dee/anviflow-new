import { fail, ok } from "@/lib/api-response";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return fail("AUTH_SESSION_EXPIRED", "Session expired. Please log in again.", 401);
  }

  return ok(user);
}
