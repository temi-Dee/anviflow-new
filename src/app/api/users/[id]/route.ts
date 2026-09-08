import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const GET = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("Get user")),
);

export const PUT = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("Update user")),
);

export const DELETE = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("Deactivate user")),
);
