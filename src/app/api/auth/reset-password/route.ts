import { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { parseJson, toErrorResponse } from "@/lib/errors";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { resetPassword } from "@/server/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const body = resetPasswordSchema.parse(await parseJson(req));
    await resetPassword(body.token, body.password);
    return ok({ reset: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
