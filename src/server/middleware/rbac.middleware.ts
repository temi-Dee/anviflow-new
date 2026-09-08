import { fail } from "@/lib/api-response";
import { hasAnyRole } from "@/lib/utils";
import type { Role } from "@/types";
import type { AuthedHandler } from "@/server/middleware/auth.middleware";

export function withRBAC(allowedRoles: Role[], handler: AuthedHandler): AuthedHandler {
  return async (req, ctx) => {
    if (!ctx.user.roles.includes("SUPER_ADMIN") && !hasAnyRole(ctx.user.roles, allowedRoles)) {
      return fail("RBAC_FORBIDDEN", "You do not have permission to perform this action.", 403);
    }

    return handler(req, ctx);
  };
}
