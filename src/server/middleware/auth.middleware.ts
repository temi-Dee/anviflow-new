import { NextRequest } from "next/server";
import { fail } from "@/lib/api-response";
import { getCurrentUser } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors";
import type { SessionUser } from "@/types";

export type AuthedHandler = (
  req: NextRequest,
  ctx: { user: SessionUser; params?: Record<string, string> },
) => Promise<Response> | Response;

export function withAuth(handler: AuthedHandler) {
  return async (req: NextRequest, routeCtx?: { params?: Promise<Record<string, string>> }) => {
    const user = await getCurrentUser();
    if (!user) {
      return fail("AUTH_SESSION_EXPIRED", "Session expired. Please log in again.", 401);
    }

    const params = routeCtx?.params ? await routeCtx.params : undefined;
    try {
      return await handler(req, { user, params });
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
