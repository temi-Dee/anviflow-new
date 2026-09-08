import { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { parseJson, toErrorResponse } from "@/lib/errors";
import { loginSchema } from "@/lib/validations/auth";
import { authenticate } from "@/server/services/auth.service";

export async function POST(req: NextRequest) {
  try {
    const body = loginSchema.parse(await parseJson(req));
    const user = await authenticate(body.email, body.password);
    return ok({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
