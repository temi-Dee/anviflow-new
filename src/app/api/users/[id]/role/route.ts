import { withAuth } from "@/server/middleware/auth.middleware";
import { withRBAC } from "@/server/middleware/rbac.middleware";
import { notImplemented } from "@/lib/api-response";

export const PUT = withAuth(
  withRBAC(["SUPER_ADMIN"], async () => notImplemented("Assign user role")),
);
