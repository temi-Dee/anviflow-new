import { signOut } from "@/lib/auth";
import { ok } from "@/lib/api-response";
import { toErrorResponse } from "@/lib/errors";

export async function POST() {
  try {
    await signOut({ redirect: false });
    return ok({ signedOut: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
