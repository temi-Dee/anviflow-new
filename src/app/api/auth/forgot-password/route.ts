import { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { parseJson, toErrorResponse } from "@/lib/errors";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { requestPasswordReset } from "@/server/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const body = forgotPasswordSchema.parse(await parseJson(req));
    await requestPasswordReset(body.email);
    return ok({
      sent: true,
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
