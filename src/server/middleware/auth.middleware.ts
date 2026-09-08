import { NextRequest } from "next/server";
import { fail } from "@/lib/api-response";
import { getCurrentUser } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors";
import type { SessionUser } from "@/types";

type RouteContext = { params: Promise<unknown> };

export type AuthedHandler = (
  req: NextRequest,
  ctx: { user: SessionUser; params?: Record<string, string> },
) => Promise<Response> | Response;

export function withAuth(handler: AuthedHandler) {
  return async (req: NextRequest, routeCtx: RouteContext) => {
    const user = await getCurrentUser();
    if (!user) {
      return fail("AUTH_SESSION_EXPIRED", "Session expired. Please log in again.", 401);
    }

    const resolved = await routeCtx.params;
    const params =
      resolved && typeof resolved === "object" ? (resolved as Record<string, string>) : undefined;

    try {
      return await handler(req, { user, params });
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
